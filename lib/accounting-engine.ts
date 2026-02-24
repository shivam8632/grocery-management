/**
 * ERP-Level Accounting Engine - Double-entry ledger system
 * Every transaction creates balanced ledger entries.
 */

// ─── Ledger Account Codes ─────────────────────────────────────────────────
export const LEDGER_ACCOUNTS = {
  // Assets
  ASSET_CASH: "asset_cash",
  ASSET_BANK: "asset_bank",
  ASSET_INVENTORY: "asset_inventory",
  ASSET_RECEIVABLE: "asset_receivable",
  // Liabilities
  LIAB_PAYABLE: "liab_payable",
  LIAB_SUPPLIER: "liab_supplier",
  LIAB_GST: "liab_gst",
  // Income
  INCOME_SALES: "income_sales",
  INCOME_OTHER: "income_other",
  // Expenses
  EXPENSE_PURCHASE: "expense_purchase",
  EXPENSE_RENT: "expense_rent",
  EXPENSE_ELECTRICITY: "expense_electricity",
  EXPENSE_SALARIES: "expense_salaries",
  EXPENSE_MISC: "expense_misc",
  // Equity
  EQUITY: "equity"
} as const;

export type LedgerAccountCode = (typeof LEDGER_ACCOUNTS)[keyof typeof LEDGER_ACCOUNTS];

export const ACCOUNT_LABELS: Record<LedgerAccountCode, string> = {
  [LEDGER_ACCOUNTS.ASSET_CASH]: "Cash in Hand",
  [LEDGER_ACCOUNTS.ASSET_BANK]: "Bank Account",
  [LEDGER_ACCOUNTS.ASSET_INVENTORY]: "Inventory Stock Value",
  [LEDGER_ACCOUNTS.ASSET_RECEIVABLE]: "Accounts Receivable",
  [LEDGER_ACCOUNTS.LIAB_PAYABLE]: "Accounts Payable",
  [LEDGER_ACCOUNTS.LIAB_SUPPLIER]: "Supplier Dues",
  [LEDGER_ACCOUNTS.LIAB_GST]: "GST Payable",
  [LEDGER_ACCOUNTS.INCOME_SALES]: "Sales Revenue",
  [LEDGER_ACCOUNTS.INCOME_OTHER]: "Other Income",
  [LEDGER_ACCOUNTS.EXPENSE_PURCHASE]: "Purchase Cost (COGS)",
  [LEDGER_ACCOUNTS.EXPENSE_RENT]: "Rent",
  [LEDGER_ACCOUNTS.EXPENSE_ELECTRICITY]: "Electricity",
  [LEDGER_ACCOUNTS.EXPENSE_SALARIES]: "Salaries",
  [LEDGER_ACCOUNTS.EXPENSE_MISC]: "Miscellaneous",
  [LEDGER_ACCOUNTS.EQUITY]: "Owner's Equity"
};

export interface LedgerEntry {
  id: string;
  date: string;
  accountCode: LedgerAccountCode;
  debit: number;
  credit: number;
  refType: "sale" | "purchase" | "expense" | "payment" | "opening" | "adjustment";
  refId?: string;
  description: string;
  createdAt: string;
}

export type InventoryValuationMethod = "fifo" | "average";

// GST split: 18% = 9% CGST + 9% SGST (intra-state)
export function splitGST(taxRate: number): { cgst: number; sgst: number } {
  const half = taxRate / 2;
  return { cgst: half, sgst: half };
}

export function getCGSTSGST(
  amount: number,
  taxRate: number
): { cgst: number; sgst: number; total: number } {
  const total = (amount * taxRate) / 100;
  const half = total / 2;
  return { cgst: half, sgst: half, total };
}

/**
 * Create ledger entries for a SALE (cash/UPI/card = immediate payment)
 * Dr: Cash/Bank (total received)
 * Cr: Sales Revenue (subtotal)
 * Cr: GST Payable (tax)
 */
export function ledgerEntriesForSale(opts: {
  saleId: string;
  date: string;
  subtotal: number;
  taxAmount: number;
  total: number;
  paymentMethod: "cash" | "upi" | "card";
  isCredit?: boolean;
  customerId?: string;
  generateId: () => string;
}): LedgerEntry[] {
  const entries: LedgerEntry[] = [];
  const now = new Date().toISOString();

  if (opts.isCredit && opts.customerId) {
    // Credit sale: Dr Receivable, Cr Sales, Cr GST Payable
    entries.push({
      id: opts.generateId(),
      date: opts.date,
      accountCode: LEDGER_ACCOUNTS.ASSET_RECEIVABLE,
      debit: opts.total,
      credit: 0,
      refType: "sale",
      refId: opts.saleId,
      description: `Sale #${opts.saleId.slice(-8)} (Credit)`,
      createdAt: now
    });
  } else {
    // Cash sale: Dr Cash/Bank
    const assetAccount =
      opts.paymentMethod === "cash" ? LEDGER_ACCOUNTS.ASSET_CASH : LEDGER_ACCOUNTS.ASSET_BANK;
    entries.push({
      id: opts.generateId(),
      date: opts.date,
      accountCode: assetAccount,
      debit: opts.total,
      credit: 0,
      refType: "sale",
      refId: opts.saleId,
      description: `Sale #${opts.saleId.slice(-8)}`,
      createdAt: now
    });
  }

  entries.push({
    id: opts.generateId(),
    date: opts.date,
    accountCode: LEDGER_ACCOUNTS.INCOME_SALES,
    debit: 0,
    credit: opts.subtotal,
    refType: "sale",
    refId: opts.saleId,
    description: `Sales Revenue`,
    createdAt: now
  });

  if (opts.taxAmount > 0) {
    entries.push({
      id: opts.generateId(),
      date: opts.date,
      accountCode: LEDGER_ACCOUNTS.LIAB_GST,
      debit: 0,
      credit: opts.taxAmount,
      refType: "sale",
      refId: opts.saleId,
      description: `GST on Sale`,
      createdAt: now
    });
  }

  return entries;
}

/**
 * Create ledger entries for COGS (inventory sold)
 * Dr: COGS, Cr: Inventory
 */
export function ledgerEntriesForCOGS(opts: {
  saleId: string;
  date: string;
  cogsAmount: number;
  generateId: () => string;
}): LedgerEntry[] {
  if (opts.cogsAmount <= 0) return [];
  const now = new Date().toISOString();
  return [
    {
      id: opts.generateId(),
      date: opts.date,
      accountCode: LEDGER_ACCOUNTS.EXPENSE_PURCHASE,
      debit: opts.cogsAmount,
      credit: 0,
      refType: "sale",
      refId: opts.saleId,
      description: `COGS - Sale #${opts.saleId.slice(-8)}`,
      createdAt: now
    },
    {
      id: opts.generateId(),
      date: opts.date,
      accountCode: LEDGER_ACCOUNTS.ASSET_INVENTORY,
      debit: 0,
      credit: opts.cogsAmount,
      refType: "sale",
      refId: opts.saleId,
      description: `Inventory sold`,
      createdAt: now
    }
  ];
}

/**
 * Create ledger entries for a PURCHASE
 * Dr: Inventory, Dr: GST Input (simplified - we track net GST); Cr: Cash or Supplier
 */
export function ledgerEntriesForPurchase(opts: {
  purchaseId: string;
  date: string;
  subtotal: number;
  taxAmount: number;
  total: number;
  isCredit: boolean;
  supplierId: string;
  paidAmount: number;
  generateId: () => string;
}): LedgerEntry[] {
  const entries: LedgerEntry[] = [];
  const now = new Date().toISOString();

  entries.push({
    id: opts.generateId(),
    date: opts.date,
    accountCode: LEDGER_ACCOUNTS.ASSET_INVENTORY,
    debit: opts.total,
    credit: 0,
    refType: "purchase",
    refId: opts.purchaseId,
    description: `Purchase #${opts.purchaseId.slice(-8)}`,
    createdAt: now
  });

  if (opts.isCredit) {
    const payable = opts.total - opts.paidAmount;
    if (payable > 0) {
      entries.push({
        id: opts.generateId(),
        date: opts.date,
        accountCode: LEDGER_ACCOUNTS.LIAB_SUPPLIER,
        debit: 0,
        credit: payable,
        refType: "purchase",
        refId: opts.purchaseId,
        description: `Supplier dues`,
        createdAt: now
      });
    }
    if (opts.paidAmount > 0) {
      entries.push({
        id: opts.generateId(),
        date: opts.date,
        accountCode: LEDGER_ACCOUNTS.ASSET_CASH,
        debit: 0,
        credit: opts.paidAmount,
        refType: "purchase",
        refId: opts.purchaseId,
        description: `Partial payment`,
        createdAt: now
      });
    }
  } else {
    entries.push({
      id: opts.generateId(),
      date: opts.date,
      accountCode: LEDGER_ACCOUNTS.ASSET_CASH,
      debit: 0,
      credit: opts.total,
      refType: "purchase",
      refId: opts.purchaseId,
      description: `Payment`,
      createdAt: now
    });
  }

  return entries;
}

/**
 * Create ledger entries for EXPENSE
 * Dr: Expense, Cr: Cash
 */
export function ledgerEntriesForExpense(opts: {
  expenseId: string;
  date: string;
  amount: number;
  expenseAccount: LedgerAccountCode;
  description: string;
  generateId: () => string;
}): LedgerEntry[] {
  const now = new Date().toISOString();
  return [
    {
      id: opts.generateId(),
      date: opts.date,
      accountCode: opts.expenseAccount,
      debit: opts.amount,
      credit: 0,
      refType: "expense",
      refId: opts.expenseId,
      description: opts.description,
      createdAt: now
    },
    {
      id: opts.generateId(),
      date: opts.date,
      accountCode: LEDGER_ACCOUNTS.ASSET_CASH,
      debit: 0,
      credit: opts.amount,
      refType: "expense",
      refId: opts.expenseId,
      description: `Payment`,
      createdAt: now
    }
  ];
}

// Assets & Expenses: debit increases (balance = debit - credit)
// Liabilities, Income, Equity: credit increases (balance = credit - debit)
const DEBIT_NORMAL: LedgerAccountCode[] = [
  "asset_cash",
  "asset_bank",
  "asset_inventory",
  "asset_receivable",
  "expense_purchase",
  "expense_rent",
  "expense_electricity",
  "expense_salaries",
  "expense_misc"
];

/**
 * Calculate account balance from ledger entries
 */
export function getAccountBalance(entries: LedgerEntry[], accountCode: LedgerAccountCode): number {
  const accountEntries = entries.filter((e) => e.accountCode === accountCode);
  let balance = 0;
  const isDebitNormal = DEBIT_NORMAL.includes(accountCode);
  for (const e of accountEntries) {
    balance += isDebitNormal ? e.debit - e.credit : e.credit - e.debit;
  }
  return balance;
}

/**
 * Get all account balances
 */
export function getAllAccountBalances(entries: LedgerEntry[]): Record<LedgerAccountCode, number> {
  const codes = Object.values(LEDGER_ACCOUNTS);
  const result = {} as Record<LedgerAccountCode, number>;
  for (const code of codes) {
    result[code] = getAccountBalance(entries, code);
  }
  return result;
}
