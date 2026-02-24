/**
 * Accounting Store - Ledger, expenses, AR/AP
 * Persisted with grocery store. Double-entry on every transaction.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  LedgerEntry,
  LedgerAccountCode,
  InventoryValuationMethod
} from "@/lib/accounting-engine";
import {
  LEDGER_ACCOUNTS,
  ledgerEntriesForSale,
  ledgerEntriesForCOGS,
  ledgerEntriesForPurchase,
  ledgerEntriesForExpense,
  getAllAccountBalances
} from "@/lib/accounting-engine";

const generateId = () =>
  (Date.now().toString(36) + Math.random().toString(36).slice(2)).slice(0, 12);

export type ExpenseCategory = "rent" | "electricity" | "salaries" | "misc";

const EXPENSE_TO_LEDGER: Record<ExpenseCategory, LedgerAccountCode> = {
  rent: "expense_rent" as LedgerAccountCode,
  electricity: "expense_electricity" as LedgerAccountCode,
  salaries: "expense_salaries" as LedgerAccountCode,
  misc: "expense_misc" as LedgerAccountCode
};

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  amount: number;
  description: string;
  createdAt: string;
}

export interface AccountingSettings {
  inventoryValuationMethod: InventoryValuationMethod;
  openingBalanceCash: number;
  openingBalanceBank: number;
}

export interface StockLot {
  id: string;
  productId: string;
  quantity: number;
  unitCost: number;
  purchaseId: string;
  date: string;
  createdAt: string;
}

interface AccountingState {
  ledgerEntries: LedgerEntry[];
  expenses: Expense[];
  stockLots: StockLot[];
  accountingSettings: AccountingSettings;

  // Ledger
  addLedgerEntries: (entries: LedgerEntry[]) => void;
  getLedgerEntries: (
    accountCode?: LedgerAccountCode,
    start?: string,
    end?: string
  ) => LedgerEntry[];
  getAccountBalances: () => Record<LedgerAccountCode, number>;

  // Expenses
  addExpense: (expense: Omit<Expense, "id" | "createdAt">) => Expense;
  getExpenses: (start?: string, end?: string) => Expense[];

  // Stock lots (FIFO)
  addStockLots: (lots: Omit<StockLot, "id" | "createdAt">[]) => void;
  consumeStockFIFO: (productId: string, quantity: number) => { cogs: number; consumed: number };
  getInventoryValueFIFO: (productId?: string) => number;

  // Settings
  updateAccountingSettings: (data: Partial<AccountingSettings>) => void;

  // Entry creation (called from grocery store)
  recordSaleLedger: (opts: {
    saleId: string;
    date: string;
    subtotal: number;
    taxAmount: number;
    total: number;
    paymentMethod: "cash" | "upi" | "card";
    isCredit?: boolean;
    customerId?: string;
    cogsAmount: number;
  }) => void;
  recordPurchaseLedger: (opts: {
    purchaseId: string;
    date: string;
    subtotal: number;
    taxAmount: number;
    total: number;
    isCredit: boolean;
    supplierId: string;
    paidAmount: number;
    items: { productId: string; quantity: number; unitCost: number }[];
  }) => void;
}

export const useAccountingStore = create<AccountingState>()(
  persist(
    (set, get) => ({
      ledgerEntries: [],
      expenses: [],
      stockLots: [],
      accountingSettings: {
        inventoryValuationMethod: "average",
        openingBalanceCash: 0,
        openingBalanceBank: 0
      },

      addLedgerEntries: (entries) => {
        set((s) => ({ ledgerEntries: [...s.ledgerEntries, ...entries] }));
      },

      getLedgerEntries: (accountCode?, start?, end?) => {
        let entries = get().ledgerEntries;
        if (accountCode) entries = entries.filter((e) => e.accountCode === accountCode);
        if (start) entries = entries.filter((e) => e.date >= start);
        if (end) entries = entries.filter((e) => e.date <= end);
        return entries.sort((a, b) => a.date.localeCompare(b.date));
      },

      getAccountBalances: () => {
        return getAllAccountBalances(get().ledgerEntries);
      },

      addExpense: (expense) => {
        const newExpense: Expense = {
          ...expense,
          id: generateId(),
          createdAt: new Date().toISOString()
        };
        const ledgerAccount = EXPENSE_TO_LEDGER[expense.category];
        const entries = ledgerEntriesForExpense({
          expenseId: newExpense.id,
          date: expense.date,
          amount: expense.amount,
          expenseAccount: ledgerAccount,
          description: expense.description,
          generateId
        });
        set((s) => ({
          expenses: [...s.expenses, newExpense],
          ledgerEntries: [...s.ledgerEntries, ...entries]
        }));
        return newExpense;
      },

      getExpenses: (start?, end?) => {
        let expenses = get().expenses;
        if (start) expenses = expenses.filter((e) => e.date >= start);
        if (end) expenses = expenses.filter((e) => e.date <= end);
        return expenses.sort((a, b) => a.date.localeCompare(b.date));
      },

      addStockLots: (lots) => {
        const newLots: StockLot[] = lots.map((l) => ({
          ...l,
          id: generateId(),
          createdAt: new Date().toISOString()
        }));
        set((s) => ({ stockLots: [...s.stockLots, ...newLots] }));
      },

      consumeStockFIFO: (productId, quantity) => {
        const lots = get()
          .stockLots.filter((l) => l.productId === productId && l.quantity > 0)
          .sort((a, b) => a.date.localeCompare(b.date));
        let remaining = quantity;
        let cogs = 0;
        const updatedLots = [...get().stockLots];

        for (const lot of lots) {
          if (remaining <= 0) break;
          const idx = updatedLots.findIndex((l) => l.id === lot.id);
          if (idx < 0) continue;
          const take = Math.min(remaining, lot.quantity);
          cogs += take * lot.unitCost;
          remaining -= take;
          updatedLots[idx] = { ...lot, quantity: lot.quantity - take };
        }

        set({ stockLots: updatedLots.filter((l) => l.quantity > 0) });
        return { cogs, consumed: quantity - remaining };
      },

      getInventoryValueFIFO: (productId?) => {
        const lots = productId
          ? get().stockLots.filter((l) => l.productId === productId)
          : get().stockLots;
        return lots.reduce((sum, l) => sum + l.quantity * l.unitCost, 0);
      },

      updateAccountingSettings: (data) => {
        set((s) => ({
          accountingSettings: { ...s.accountingSettings, ...data }
        }));
      },

      recordSaleLedger: (opts) => {
        const date = opts.date.slice(0, 10);
        const saleEntries = ledgerEntriesForSale({
          ...opts,
          date,
          generateId
        });
        const cogsEntries = ledgerEntriesForCOGS({
          saleId: opts.saleId,
          date,
          cogsAmount: opts.cogsAmount,
          generateId
        });
        set((s) => ({
          ledgerEntries: [...s.ledgerEntries, ...saleEntries, ...cogsEntries]
        }));
      },

      recordPurchaseLedger: (opts) => {
        const date = opts.date.slice(0, 10);
        const entries = ledgerEntriesForPurchase({
          ...opts,
          date,
          generateId
        });
        set((s) => {
          const newStockLots: StockLot[] = [];
          if (s.accountingSettings.inventoryValuationMethod === "fifo") {
            for (const item of opts.items) {
              newStockLots.push({
                id: generateId(),
                productId: item.productId,
                quantity: item.quantity,
                unitCost: item.unitCost,
                purchaseId: opts.purchaseId,
                date,
                createdAt: new Date().toISOString()
              });
            }
          }
          return {
            ledgerEntries: [...s.ledgerEntries, ...entries],
            stockLots: [...s.stockLots, ...newStockLots]
          };
        });
      }
    }),
    {
      name: "grocery-accounting-storage",
      partialize: (s) => ({
        ledgerEntries: s.ledgerEntries,
        expenses: s.expenses,
        stockLots: s.stockLots,
        accountingSettings: s.accountingSettings
      })
    }
  )
);
