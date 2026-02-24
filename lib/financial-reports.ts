/**
 * Financial report calculations from ledger and store data
 */

import type { LedgerAccountCode, LedgerEntry } from "@/lib/accounting-engine";
import { LEDGER_ACCOUNTS, getAccountBalance } from "@/lib/accounting-engine";
import type { Sale } from "@/store/grocery-store";

export function computeBalanceSheet(entries: LedgerEntry[]) {
  const bal = (code: LedgerAccountCode) => getAccountBalance(entries, code);

  const cash = bal(LEDGER_ACCOUNTS.ASSET_CASH);
  const bank = bal(LEDGER_ACCOUNTS.ASSET_BANK);
  const inventory = bal(LEDGER_ACCOUNTS.ASSET_INVENTORY);
  const receivable = bal(LEDGER_ACCOUNTS.ASSET_RECEIVABLE);

  const payable = bal(LEDGER_ACCOUNTS.LIAB_PAYABLE);
  const supplier = bal(LEDGER_ACCOUNTS.LIAB_SUPPLIER);
  const gst = bal(LEDGER_ACCOUNTS.LIAB_GST);

  const sales = bal(LEDGER_ACCOUNTS.INCOME_SALES);
  const otherIncome = bal(LEDGER_ACCOUNTS.INCOME_OTHER);
  const cogs = bal(LEDGER_ACCOUNTS.EXPENSE_PURCHASE);
  const rent = bal(LEDGER_ACCOUNTS.EXPENSE_RENT);
  const electricity = bal(LEDGER_ACCOUNTS.EXPENSE_ELECTRICITY);
  const salaries = bal(LEDGER_ACCOUNTS.EXPENSE_SALARIES);
  const misc = bal(LEDGER_ACCOUNTS.EXPENSE_MISC);

  const currentAssets = cash + bank + inventory + receivable;
  const currentLiabilities = payable + supplier + gst;
  const totalExpenses = cogs + rent + electricity + salaries + misc;
  const totalIncome = sales + otherIncome;
  const netProfit = totalIncome - totalExpenses;
  const equity = netProfit;

  return {
    assets: {
      cash,
      bank,
      inventory,
      receivable,
      total: currentAssets
    },
    liabilities: {
      payable,
      supplier,
      gst,
      total: currentLiabilities
    },
    equity,
    totalLiabilitiesAndEquity: currentLiabilities + equity
  };
}

export function computePL(entries: LedgerEntry[], startDate?: string, endDate?: string) {
  let filtered = entries;
  if (startDate) filtered = filtered.filter((e) => e.date >= startDate);
  if (endDate) filtered = filtered.filter((e) => e.date <= endDate);

  const bal = (code: LedgerAccountCode) =>
    filtered.filter((e) => e.accountCode === code).reduce((s, e) => s + e.debit - e.credit, 0);

  const revenue = bal(LEDGER_ACCOUNTS.INCOME_SALES) + bal(LEDGER_ACCOUNTS.INCOME_OTHER);
  const cogsVal = bal(LEDGER_ACCOUNTS.EXPENSE_PURCHASE);
  const grossProfit = revenue - cogsVal;
  const rent = bal(LEDGER_ACCOUNTS.EXPENSE_RENT);
  const electricity = bal(LEDGER_ACCOUNTS.EXPENSE_ELECTRICITY);
  const salaries = bal(LEDGER_ACCOUNTS.EXPENSE_SALARIES);
  const misc = bal(LEDGER_ACCOUNTS.EXPENSE_MISC);
  const operatingExpenses = rent + electricity + salaries + misc;
  const netProfit = grossProfit - operatingExpenses;
  const netMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;

  return {
    revenue,
    cogs: cogsVal,
    grossProfit,
    operatingExpenses,
    netProfit,
    netMargin,
    breakdown: { rent, electricity, salaries, misc }
  };
}

export function computeGSTSummary(sales: Sale[], purchases: { taxAmount?: number }[]) {
  const gstCollected = sales.reduce((s, sale) => s + (sale.taxAmount ?? 0), 0);
  const gstPaid = purchases.reduce((s, p) => s + (p.taxAmount ?? 0), 0);
  const netGSTPayable = gstCollected - gstPaid;
  const { cgst: cgstCollected, sgst: sgstCollected } = {
    cgst: gstCollected / 2,
    sgst: gstCollected / 2
  };
  const { cgst: cgstPaid, sgst: sgstPaid } = {
    cgst: gstPaid / 2,
    sgst: gstPaid / 2
  };
  return {
    gstCollected,
    gstPaid,
    netGSTPayable,
    cgstCollected,
    sgstCollected,
    cgstPaid,
    sgstPaid
  };
}
