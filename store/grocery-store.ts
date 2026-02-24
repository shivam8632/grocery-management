/**
 * Grocery Management Store - Frontend-only state with localStorage persistence
 * All CRUD operations handled entirely on the frontend. No APIs.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAccountingStore } from "@/store/accounting-store";

// ─── Types ───────────────────────────────────────────────────────────────
export type UserRole = "admin" | "cashier";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  password: string;
}

export type ProductCategory =
  | "fruits"
  | "vegetables"
  | "dairy"
  | "beverages"
  | "snacks"
  | "bakery"
  | "frozen"
  | "household"
  | "personal_care"
  | "other";

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export type PricingType = "fixed" | "weight" | "volume" | "amount";

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode?: string;
  category: ProductCategory;
  purchasePrice: number;
  sellingPrice: number;
  stockQuantity: number;
  lowStockThreshold: number;
  expiryDate?: string;
  supplierId?: string;
  unit?: string;
  imageUrl?: string;
  isClearance?: boolean;
  pricingType?: PricingType;
  createdAt: string;
}

export type PromotionType = "product" | "category";
export type PromotionDiscountType = "percentage" | "flat";

export interface Promotion {
  id: string;
  name: string;
  type: PromotionType;
  discountType: PromotionDiscountType;
  discountValue: number;
  productId?: string;
  category?: ProductCategory;
  startDate?: string;
  endDate?: string;
  enabled: boolean;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone: string;
  address?: string;
  outstandingBalance: number;
  createdAt: string;
}

export type PaymentMethod = "cash" | "upi" | "card";

export interface SaleItem {
  productId: string;
  productName: string;
  productImageUrl?: string;
  quantity: number;
  unitPrice: number;
  total: number;
  originalUnitPrice?: number;
  promotionLabel?: string;
  isComboFree?: boolean;
  comboOfferName?: string;
  bulkDiscountLabel?: number;
  unitDisplay?: string;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discountType: "percentage" | "flat";
  discountValue: number;
  discountAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  createdAt: string;
  createdBy?: string;
  customerId?: string;
  couponCode?: string;
  couponDiscount?: number;
  loyaltyRedeemed?: number;
  promoBreakdown?: {
    productPromo?: number;
    bulkDiscount?: number;
    comboSavings?: number;
    bundleSavings?: number;
  };
}

// Combo: Buy X Get Y Free
export interface ComboOffer {
  id: string;
  name: string;
  triggerProductId: string;
  triggerQuantity: number;
  freeProductId: string;
  freeQuantity: number;
  startDate?: string;
  endDate?: string;
  enabled: boolean;
  createdAt: string;
}

// Bundle: Multiple products at special price
export interface BundleDeal {
  id: string;
  name: string;
  productIds: string[];
  bundlePrice: number;
  startDate?: string;
  endDate?: string;
  enabled: boolean;
  createdAt: string;
}

// Bulk: Buy N+ get discount
export interface BulkDiscountRule {
  id: string;
  name: string;
  productId?: string;
  category?: ProductCategory;
  minQuantity: number;
  discountType: "percentage" | "flat";
  discountValue: number;
  startDate?: string;
  endDate?: string;
  enabled: boolean;
  createdAt: string;
}

// Coupon codes
export interface Coupon {
  id: string;
  code: string;
  discountType: "percentage" | "flat";
  discountValue: number;
  minCartValue: number;
  expiryDate?: string;
  usageLimit: number;
  usedCount: number;
  enabled: boolean;
  createdAt: string;
}

// Customers (for loyalty)
export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  loyaltyPoints: number;
  createdAt: string;
}

// Loyalty config
export interface LoyaltySettings {
  pointsPer100: number;
  redemptionValue: number; // 1 point = ₹X
}

export interface PurchaseItem {
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  total: number;
}

export interface Purchase {
  id: string;
  supplierId: string;
  supplierName: string;
  items: PurchaseItem[];
  subtotal: number;
  taxAmount: number;
  total: number;
  status: "pending" | "paid" | "partial";
  paidAmount: number;
  createdAt: string;
}

// ─── Helpers ───────────────────────────────────────────────────────────────
const generateId = () =>
  (Date.now().toString(36) + Math.random().toString(36).slice(2)).slice(0, 12);

const today = () => new Date().toISOString().slice(0, 10);

// ─── Default Admin ────────────────────────────────────────────────────────
const defaultAdmin: User = {
  id: "admin-1",
  email: "admin@grocery.com",
  name: "Admin",
  role: "admin",
  password: "admin123"
};

// ─── Default Products (sample) ─────────────────────────────────────────────
const defaultProducts: Product[] = [
  {
    id: "p1",
    name: "Apples",
    sku: "FRU-001",
    category: "fruits",
    purchasePrice: 40,
    sellingPrice: 120,
    stockQuantity: 50,
    lowStockThreshold: 10,
    unit: "kg",
    pricingType: "weight",
    imageUrl: "/images/products/apple.svg",
    createdAt: today()
  },
  {
    id: "p2",
    name: "Tomatoes",
    sku: "VEG-001",
    category: "vegetables",
    purchasePrice: 30,
    sellingPrice: 45,
    stockQuantity: 80,
    lowStockThreshold: 15,
    unit: "kg",
    pricingType: "weight",
    imageUrl: "/images/products/tomato.svg",
    createdAt: today()
  },
  {
    id: "p3",
    name: "Milk",
    sku: "DAI-001",
    category: "dairy",
    purchasePrice: 50,
    sellingPrice: 60,
    stockQuantity: 50,
    lowStockThreshold: 5,
    unit: "L",
    pricingType: "volume",
    expiryDate: today(),
    imageUrl: "/images/products/milk.svg",
    createdAt: today()
  },
  {
    id: "p4",
    name: "Cola 500ml",
    sku: "BEV-001",
    category: "beverages",
    purchasePrice: 25,
    sellingPrice: 35,
    stockQuantity: 100,
    lowStockThreshold: 20,
    unit: "bottle",
    pricingType: "fixed",
    imageUrl: "/images/products/cola.svg",
    createdAt: today()
  },
  {
    id: "p5",
    name: "Chips Pack",
    sku: "SNK-001",
    category: "snacks",
    purchasePrice: 15,
    sellingPrice: 25,
    stockQuantity: 60,
    lowStockThreshold: 10,
    unit: "pack",
    pricingType: "fixed",
    imageUrl: "/images/products/chips.svg",
    createdAt: today()
  }
];

// ─── Default Suppliers ────────────────────────────────────────────────────
const defaultSuppliers: Supplier[] = [
  {
    id: "s1",
    name: "Fresh Farms Co.",
    contactPerson: "John",
    phone: "+91 98765 43210",
    outstandingBalance: 0,
    createdAt: today()
  },
  {
    id: "s2",
    name: "Dairy Delight",
    contactPerson: "Priya",
    phone: "+91 91234 56789",
    outstandingBalance: 0,
    createdAt: today()
  }
];

// ─── Store Interface ──────────────────────────────────────────────────────
interface GroceryState {
  users: User[];
  currentUser: User | null;

  products: Product[];
  suppliers: Supplier[];
  sales: Sale[];
  purchases: Purchase[];
  promotions: Promotion[];
  comboOffers: ComboOffer[];
  bundleDeals: BundleDeal[];
  bulkDiscountRules: BulkDiscountRule[];
  coupons: Coupon[];
  customers: Customer[];
  loyaltySettings: LoyaltySettings;

  // Auth
  login: (email: string, password: string) => User | null;
  logout: () => void;
  setCurrentUser: (user: User | null) => void;

  // Users
  addUser: (user: Omit<User, "id">) => User;
  updateUser: (id: string, data: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // Products
  addProduct: (product: Omit<Product, "id" | "createdAt">) => Product;
  updateProduct: (id: string, data: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  getProduct: (id: string) => Product | undefined;
  getProductStockStatus: (product: Product) => StockStatus;
  getLowStockProducts: () => Product[];
  getExpiringProducts: (days?: number) => Product[];

  // Suppliers
  addSupplier: (supplier: Omit<Supplier, "id" | "createdAt">) => Supplier;
  updateSupplier: (id: string, data: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  getSupplier: (id: string) => Supplier | undefined;

  // Sales
  addSale: (sale: Omit<Sale, "id" | "createdAt">) => Sale;
  getSale: (id: string) => Sale | undefined;
  getSalesByDateRange: (start: string, end: string) => Sale[];
  getTodaySales: () => Sale[];
  getTopSellingProducts: (
    limit?: number
  ) => { productId: string; productName: string; quantity: number; revenue: number }[];

  // Purchases
  addPurchase: (purchase: Omit<Purchase, "id" | "createdAt">) => Purchase;
  getPurchase: (id: string) => Purchase | undefined;
  getPurchasesBySupplier: (supplierId: string) => Purchase[];

  // Promotions
  addPromotion: (promo: Omit<Promotion, "id" | "createdAt">) => Promotion;
  updatePromotion: (id: string, data: Partial<Promotion>) => Promotion | undefined;
  deletePromotion: (id: string) => void;
  getPromotion: (id: string) => Promotion | undefined;
  getActivePromotions: () => Promotion[];
  getEffectivePromotion: (productId: string, category: ProductCategory) => Promotion | null;

  // Combo Offers
  addComboOffer: (o: Omit<ComboOffer, "id" | "createdAt">) => ComboOffer;
  updateComboOffer: (id: string, data: Partial<ComboOffer>) => ComboOffer | undefined;
  deleteComboOffer: (id: string) => void;
  getActiveComboOffers: () => ComboOffer[];

  // Bundle Deals
  addBundleDeal: (o: Omit<BundleDeal, "id" | "createdAt">) => BundleDeal;
  updateBundleDeal: (id: string, data: Partial<BundleDeal>) => BundleDeal | undefined;
  deleteBundleDeal: (id: string) => void;
  getActiveBundleDeals: () => BundleDeal[];

  // Bulk Discount Rules
  addBulkRule: (o: Omit<BulkDiscountRule, "id" | "createdAt">) => BulkDiscountRule;
  updateBulkRule: (id: string, data: Partial<BulkDiscountRule>) => BulkDiscountRule | undefined;
  deleteBulkRule: (id: string) => void;
  getActiveBulkRules: () => BulkDiscountRule[];

  // Coupons
  addCoupon: (o: Omit<Coupon, "id" | "createdAt" | "usedCount">) => Coupon;
  updateCoupon: (id: string, data: Partial<Coupon>) => Coupon | undefined;
  deleteCoupon: (id: string) => void;
  getCouponByCode: (code: string) => Coupon | null;
  incrementCouponUsage: (id: string) => void;

  // Customers
  addCustomer: (o: Omit<Customer, "id" | "createdAt" | "loyaltyPoints">) => Customer;
  updateCustomer: (id: string, data: Partial<Customer>) => Customer | undefined;
  deleteCustomer: (id: string) => void;
  getCustomer: (id: string) => Customer | undefined;
  getCustomerByPhone: (phone: string) => Customer | undefined;
  addLoyaltyPoints: (customerId: string, points: number) => void;
  redeemLoyaltyPoints: (customerId: string, points: number) => boolean;

  // Loyalty Settings
  getLoyaltySettings: () => LoyaltySettings;
  updateLoyaltySettings: (data: Partial<LoyaltySettings>) => void;

  // Analytics
  getTotalRevenue: (start?: string, end?: string) => number;
  getInventoryValue: () => number;
  getMonthlyRevenue: (months?: number) => { month: string; revenue: number }[];
}

// ─── Store Implementation ─────────────────────────────────────────────────
export const useGroceryStore = create<GroceryState>()(
  persist(
    (set, get) => ({
      users: [defaultAdmin],
      currentUser: null,
      products: defaultProducts,
      suppliers: defaultSuppliers,
      sales: [],
      purchases: [],
      promotions: [],
      comboOffers: [],
      bundleDeals: [],
      bulkDiscountRules: [],
      coupons: [],
      customers: [],
      loyaltySettings: { pointsPer100: 10, redemptionValue: 1 },

      login: (email, password) => {
        const user = get().users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );
        if (user) set({ currentUser: user });
        return user ?? null;
      },
      logout: () => set({ currentUser: null }),
      setCurrentUser: (user) => set({ currentUser: user }),

      addUser: (user) => {
        const newUser: User = { ...user, id: generateId() };
        set((s) => ({ users: [...s.users, newUser] }));
        return newUser;
      },
      updateUser: (id, data) => {
        set((s) => ({
          users: s.users.map((u) => (u.id === id ? { ...u, ...data } : u))
        }));
        return get().users.find((u) => u.id === id)!;
      },
      deleteUser: (id) => set((s) => ({ users: s.users.filter((u) => u.id !== id) })),

      addProduct: (product) => {
        const newProduct: Product = { ...product, id: generateId(), createdAt: today() };
        set((s) => ({ products: [...s.products, newProduct] }));
        return newProduct;
      },
      updateProduct: (id, data) => {
        set((s) => ({
          products: s.products.map((p) => (p.id === id ? { ...p, ...data } : p))
        }));
        return get().products.find((p) => p.id === id)!;
      },
      deleteProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),
      getProduct: (id) => get().products.find((p) => p.id === id),
      getProductStockStatus: (product) => {
        if (product.stockQuantity <= 0) return "out_of_stock";
        if (product.stockQuantity <= product.lowStockThreshold) return "low_stock";
        return "in_stock";
      },
      getLowStockProducts: () =>
        get().products.filter((p) => p.stockQuantity <= p.lowStockThreshold && p.stockQuantity > 0),
      getExpiringProducts: (days = 7) => {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() + days);
        const cutoffStr = cutoff.toISOString().slice(0, 10);
        return get().products.filter(
          (p) => p.expiryDate && p.expiryDate <= cutoffStr && p.stockQuantity > 0
        );
      },

      addSupplier: (supplier) => {
        const newSupplier: Supplier = { ...supplier, id: generateId(), createdAt: today() };
        set((s) => ({ suppliers: [...s.suppliers, newSupplier] }));
        return newSupplier;
      },
      updateSupplier: (id, data) => {
        set((s) => ({
          suppliers: s.suppliers.map((s) => (s.id === id ? { ...s, ...data } : s))
        }));
        return get().suppliers.find((s) => s.id === id)!;
      },
      deleteSupplier: (id) => set((s) => ({ suppliers: s.suppliers.filter((s) => s.id !== id) })),
      getSupplier: (id) => get().suppliers.find((s) => s.id === id),

      addSale: (sale) => {
        const newSale: Sale = { ...sale, id: generateId(), createdAt: new Date().toISOString() };
        const products = get().products;
        const accStore = useAccountingStore.getState();
        const valuationMethod = accStore.accountingSettings?.inventoryValuationMethod ?? "average";

        let cogsAmount = 0;
        for (const item of sale.items) {
          if (item.isComboFree) continue;
          const product = products.find((p) => p.id === item.productId);
          if (!product) continue;
          if (valuationMethod === "fifo") {
            const { cogs } = accStore.consumeStockFIFO(item.productId, item.quantity);
            cogsAmount += cogs;
          } else {
            cogsAmount += (product.purchasePrice ?? 0) * item.quantity;
          }
        }

        accStore.recordSaleLedger({
          saleId: newSale.id,
          date: newSale.createdAt,
          subtotal: sale.subtotal,
          taxAmount: sale.taxAmount,
          total: sale.total,
          paymentMethod: sale.paymentMethod,
          isCredit: false,
          customerId: sale.customerId,
          cogsAmount
        });

        set((s) => {
          const products = s.products.map((p) => {
            const item = sale.items.find((i) => i.productId === p.id);
            if (!item) return p;
            return { ...p, stockQuantity: Math.max(0, p.stockQuantity - item.quantity) };
          });
          return { sales: [...s.sales, newSale], products };
        });
        return newSale;
      },
      getSale: (id) => get().sales.find((s) => s.id === id),
      getSalesByDateRange: (start, end) =>
        get().sales.filter((s) => {
          const d = s.createdAt.slice(0, 10);
          return d >= start && d <= end;
        }),
      getTodaySales: () => {
        const d = today();
        return get().sales.filter((s) => s.createdAt.startsWith(d));
      },
      getTopSellingProducts: (limit = 10) => {
        const map = new Map<string, { productName: string; quantity: number; revenue: number }>();
        for (const sale of get().sales) {
          for (const item of sale.items) {
            const curr = map.get(item.productId);
            if (curr) {
              curr.quantity += item.quantity;
              curr.revenue += item.total;
            } else {
              map.set(item.productId, {
                productName: item.productName,
                quantity: item.quantity,
                revenue: item.total
              });
            }
          }
        }
        return [...map.entries()]
          .map(([productId, v]) => ({ productId, ...v }))
          .sort((a, b) => b.quantity - a.quantity)
          .slice(0, limit);
      },

      addPurchase: (purchase) => {
        const newPurchase: Purchase = {
          ...purchase,
          id: generateId(),
          createdAt: new Date().toISOString()
        };
        const isCredit = purchase.status !== "paid" && purchase.paidAmount < purchase.total;
        useAccountingStore.getState().recordPurchaseLedger({
          purchaseId: newPurchase.id,
          date: newPurchase.createdAt,
          subtotal: purchase.subtotal,
          taxAmount: purchase.taxAmount ?? 0,
          total: purchase.total,
          isCredit,
          supplierId: purchase.supplierId,
          paidAmount: purchase.paidAmount ?? 0,
          items: purchase.items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            unitCost: i.unitCost
          }))
        });
        set((s) => {
          const products = s.products.map((p) => {
            const item = purchase.items.find((i) => i.productId === p.id);
            if (!item) return p;
            return {
              ...p,
              stockQuantity: p.stockQuantity + item.quantity,
              purchasePrice: item.unitCost
            };
          });
          return { purchases: [...s.purchases, newPurchase], products };
        });
        return newPurchase;
      },
      getPurchase: (id) => get().purchases.find((p) => p.id === id),
      getPurchasesBySupplier: (supplierId) =>
        get().purchases.filter((p) => p.supplierId === supplierId),

      addPromotion: (promo) => {
        const newPromo: Promotion = {
          ...promo,
          id: generateId(),
          createdAt: new Date().toISOString()
        };
        set((s) => ({ promotions: [...(s.promotions ?? []), newPromo] }));
        return newPromo;
      },
      updatePromotion: (id, data) => {
        set((s) => ({
          promotions: (s.promotions ?? []).map((p) => (p.id === id ? { ...p, ...data } : p))
        }));
        return get().promotions.find((p) => p.id === id);
      },
      deletePromotion: (id) =>
        set((s) => ({ promotions: (s.promotions ?? []).filter((p) => p.id !== id) })),
      getPromotion: (id) => (get().promotions ?? []).find((p) => p.id === id),
      getActivePromotions: () => {
        const todayStr = new Date().toISOString().slice(0, 10);
        return (get().promotions ?? []).filter((p) => {
          if (!p.enabled) return false;
          if (p.startDate && p.startDate > todayStr) return false;
          if (p.endDate && p.endDate < todayStr) return false;
          return true;
        });
      },
      getEffectivePromotion: (productId, category) => {
        const active = get().getActivePromotions();
        const productPromo = active.find((p) => p.type === "product" && p.productId === productId);
        if (productPromo) return productPromo;
        const categoryPromo = active.find((p) => p.type === "category" && p.category === category);
        return categoryPromo || null;
      },

      addComboOffer: (o) => {
        const newO: ComboOffer = { ...o, id: generateId(), createdAt: new Date().toISOString() };
        set((s) => ({ comboOffers: [...(s.comboOffers ?? []), newO] }));
        return newO;
      },
      updateComboOffer: (id, data) => {
        set((s) => ({
          comboOffers: (s.comboOffers ?? []).map((o) => (o.id === id ? { ...o, ...data } : o))
        }));
        return get().comboOffers?.find((o) => o.id === id);
      },
      deleteComboOffer: (id) =>
        set((s) => ({ comboOffers: (s.comboOffers ?? []).filter((o) => o.id !== id) })),
      getActiveComboOffers: () => {
        const todayStr = new Date().toISOString().slice(0, 10);
        return (get().comboOffers ?? []).filter((o) => {
          if (!o.enabled) return false;
          if (o.startDate && o.startDate > todayStr) return false;
          if (o.endDate && o.endDate < todayStr) return false;
          return true;
        });
      },

      addBundleDeal: (o) => {
        const newO: BundleDeal = { ...o, id: generateId(), createdAt: new Date().toISOString() };
        set((s) => ({ bundleDeals: [...(s.bundleDeals ?? []), newO] }));
        return newO;
      },
      updateBundleDeal: (id, data) => {
        set((s) => ({
          bundleDeals: (s.bundleDeals ?? []).map((o) => (o.id === id ? { ...o, ...data } : o))
        }));
        return get().bundleDeals?.find((o) => o.id === id);
      },
      deleteBundleDeal: (id) =>
        set((s) => ({ bundleDeals: (s.bundleDeals ?? []).filter((o) => o.id !== id) })),
      getActiveBundleDeals: () => {
        const todayStr = new Date().toISOString().slice(0, 10);
        return (get().bundleDeals ?? []).filter((o) => {
          if (!o.enabled) return false;
          if (o.startDate && o.startDate > todayStr) return false;
          if (o.endDate && o.endDate < todayStr) return false;
          return true;
        });
      },

      addBulkRule: (o) => {
        const newO: BulkDiscountRule = {
          ...o,
          id: generateId(),
          createdAt: new Date().toISOString()
        };
        set((s) => ({ bulkDiscountRules: [...(s.bulkDiscountRules ?? []), newO] }));
        return newO;
      },
      updateBulkRule: (id, data) => {
        set((s) => ({
          bulkDiscountRules: (s.bulkDiscountRules ?? []).map((o) =>
            o.id === id ? { ...o, ...data } : o
          )
        }));
        return get().bulkDiscountRules?.find((o) => o.id === id);
      },
      deleteBulkRule: (id) =>
        set((s) => ({ bulkDiscountRules: (s.bulkDiscountRules ?? []).filter((o) => o.id !== id) })),
      getActiveBulkRules: () => {
        const todayStr = new Date().toISOString().slice(0, 10);
        return (get().bulkDiscountRules ?? []).filter((o) => {
          if (!o.enabled) return false;
          if (o.startDate && o.startDate > todayStr) return false;
          if (o.endDate && o.endDate < todayStr) return false;
          return true;
        });
      },

      addCoupon: (o) => {
        const newO: Coupon = {
          ...o,
          id: generateId(),
          usedCount: 0,
          createdAt: new Date().toISOString()
        };
        set((s) => ({ coupons: [...(s.coupons ?? []), newO] }));
        return newO;
      },
      updateCoupon: (id, data) => {
        set((s) => ({
          coupons: (s.coupons ?? []).map((c) => (c.id === id ? { ...c, ...data } : c))
        }));
        return get().coupons?.find((c) => c.id === id);
      },
      deleteCoupon: (id) => set((s) => ({ coupons: (s.coupons ?? []).filter((c) => c.id !== id) })),
      getCouponByCode: (code) => {
        const c = (get().coupons ?? []).find(
          (x) => x.code.toLowerCase() === code.toLowerCase() && x.enabled
        );
        if (!c) return null;
        if (c.usedCount >= c.usageLimit) return null;
        if (c.expiryDate && c.expiryDate < new Date().toISOString().slice(0, 10)) return null;
        return c;
      },
      incrementCouponUsage: (id) => {
        set((s) => ({
          coupons: (s.coupons ?? []).map((c) =>
            c.id === id ? { ...c, usedCount: c.usedCount + 1 } : c
          )
        }));
      },

      addCustomer: (o) => {
        const newO: Customer = {
          ...o,
          id: generateId(),
          loyaltyPoints: 0,
          createdAt: new Date().toISOString()
        };
        set((s) => ({ customers: [...(s.customers ?? []), newO] }));
        return newO;
      },
      updateCustomer: (id, data) => {
        set((s) => ({
          customers: (s.customers ?? []).map((c) => (c.id === id ? { ...c, ...data } : c))
        }));
        return get().customers?.find((c) => c.id === id);
      },
      deleteCustomer: (id) =>
        set((s) => ({ customers: (s.customers ?? []).filter((c) => c.id !== id) })),
      getCustomer: (id) => get().customers?.find((c) => c.id === id),
      getCustomerByPhone: (phone) =>
        get().customers?.find((c) => c.phone.replace(/\D/g, "") === phone.replace(/\D/g, "")),
      addLoyaltyPoints: (customerId, points) => {
        set((s) => ({
          customers: (s.customers ?? []).map((c) =>
            c.id === customerId ? { ...c, loyaltyPoints: c.loyaltyPoints + points } : c
          )
        }));
      },
      redeemLoyaltyPoints: (customerId, points) => {
        const c = get().customers?.find((x) => x.id === customerId);
        if (!c || c.loyaltyPoints < points) return false;
        set((s) => ({
          customers: (s.customers ?? []).map((x) =>
            x.id === customerId ? { ...x, loyaltyPoints: x.loyaltyPoints - points } : x
          )
        }));
        return true;
      },

      getLoyaltySettings: () => get().loyaltySettings ?? { pointsPer100: 10, redemptionValue: 1 },
      updateLoyaltySettings: (data) =>
        set((s) => ({
          loyaltySettings: {
            ...(s.loyaltySettings ?? { pointsPer100: 10, redemptionValue: 1 }),
            ...data
          }
        })),

      getTotalRevenue: (start?, end?) => {
        const sales = start && end ? get().getSalesByDateRange(start, end) : get().sales;
        return sales.reduce((sum, s) => sum + s.total, 0);
      },
      getInventoryValue: () =>
        get().products.reduce((sum, p) => sum + p.stockQuantity * p.purchasePrice, 0),
      getMonthlyRevenue: (months = 6) => {
        const result: { month: string; revenue: number }[] = [];
        const now = new Date();
        for (let i = months - 1; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
          const end = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().slice(0, 10);
          result.push({
            month: d.toLocaleString("default", { month: "short", year: "2-digit" }),
            revenue: get().getTotalRevenue(start, end)
          });
        }
        return result;
      }
    }),
    {
      name: "grocery-management-storage",
      partialize: (s) => ({
        users: s.users,
        currentUser: s.currentUser,
        products: s.products,
        suppliers: s.suppliers,
        sales: s.sales,
        purchases: s.purchases,
        promotions: s.promotions,
        comboOffers: s.comboOffers,
        bundleDeals: s.bundleDeals,
        bulkDiscountRules: s.bulkDiscountRules,
        coupons: s.coupons,
        customers: s.customers,
        loyaltySettings: s.loyaltySettings
      })
    }
  )
);
