/**
 * Modular Discount Engine - Priority: Combo → Product/Category → Bulk → Coupon → Loyalty
 * Pure functions for cart calculation.
 */

import type {
  Product,
  Promotion,
  ComboOffer,
  BundleDeal,
  BulkDiscountRule,
  Coupon,
  ProductCategory
} from "@/store/grocery-store";

export interface CartItem {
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
  bundleDealId?: string;
  unitDisplay?: string;
}

export interface DiscountBreakdown {
  productPromo: number;
  bulkDiscount: number;
  comboSavings: number;
  bundleSavings: number;
  couponDiscount: number;
  loyaltyRedeemed: number;
  totalSavings: number;
}

export interface CartResult {
  items: CartItem[];
  subtotal: number;
  breakdown: DiscountBreakdown;
  preTaxTotal: number;
  taxAmount: number;
  finalTotal: number;
}

function applyProductPromo(
  product: Product,
  promotions: Promotion[],
  today: string
): { price: number; label: string } | null {
  const active = promotions.filter((p) => {
    if (!p.enabled) return false;
    if (p.startDate && p.startDate > today) return false;
    if (p.endDate && p.endDate < today) return false;
    return true;
  });
  const productPromo = active.find((p) => p.type === "product" && p.productId === product.id);
  if (productPromo) {
    const savings =
      productPromo.discountType === "percentage"
        ? (product.sellingPrice * productPromo.discountValue) / 100
        : Math.min(productPromo.discountValue, product.sellingPrice);
    return {
      price: Math.max(0, product.sellingPrice - savings),
      label:
        productPromo.discountType === "percentage"
          ? `${productPromo.discountValue}% OFF`
          : `₹${productPromo.discountValue} OFF`
    };
  }
  const categoryPromo = active.find(
    (p) => p.type === "category" && p.category === product.category
  );
  if (categoryPromo) {
    const savings =
      categoryPromo.discountType === "percentage"
        ? (product.sellingPrice * categoryPromo.discountValue) / 100
        : Math.min(categoryPromo.discountValue, product.sellingPrice);
    return {
      price: Math.max(0, product.sellingPrice - savings),
      label:
        categoryPromo.discountType === "percentage"
          ? `${categoryPromo.discountValue}% OFF`
          : `₹${categoryPromo.discountValue} OFF`
    };
  }
  return null;
}

function applyBulkRule(
  product: Product,
  quantity: number,
  rules: BulkDiscountRule[],
  today: string
): { savingsPerUnit: number; label: string } | null {
  const active = rules.filter((r) => {
    if (!r.enabled) return false;
    if (r.startDate && r.startDate > today) return false;
    if (r.endDate && r.endDate < today) return false;
    return true;
  });
  const rule = active.find((r) => {
    if (r.productId) return r.productId === product.id && quantity >= r.minQuantity;
    return r.category === product.category && quantity >= r.minQuantity;
  });
  if (!rule) return null;
  const basePrice = product.sellingPrice;
  const totalSavings =
    rule.discountType === "percentage"
      ? (basePrice * quantity * rule.discountValue) / 100
      : Math.min(
          rule.discountValue * Math.floor(quantity / rule.minQuantity),
          basePrice * quantity
        );
  const savingsPerUnit = totalSavings / quantity;
  return {
    savingsPerUnit,
    label:
      rule.discountType === "percentage"
        ? `Bulk ${rule.discountValue}% OFF`
        : `Bulk ₹${rule.discountValue} OFF`
  };
}

export function computeCart(
  cartItems: CartItem[],
  products: Product[],
  opts: {
    promotions: Promotion[];
    comboOffers: ComboOffer[];
    bundleDeals: BundleDeal[];
    bulkRules: BulkDiscountRule[];
    coupon: Coupon | null;
    loyaltyRedeemAmount: number;
    taxRate: number;
    manualDiscount?: number;
    manualDiscountType?: "percentage" | "flat";
    manualDiscountValue?: number;
  }
): CartResult {
  const today = new Date().toISOString().slice(0, 10);
  const productMap = new Map(products.map((p) => [p.id, p]));

  // 1. Start with base items (apply product/category promo first)
  let items: CartItem[] = cartItems.map((item) => {
    const product = productMap.get(item.productId);
    if (!product || item.isComboFree) return item;
    const promo = applyProductPromo(product, opts.promotions, today);
    const unitPrice = promo ? promo.price : product.sellingPrice;
    return {
      ...item,
      unitPrice,
      total: Math.round(unitPrice * item.quantity * 100) / 100,
      originalUnitPrice: promo ? product.sellingPrice : item.originalUnitPrice,
      promotionLabel: promo ? promo.label : item.promotionLabel
    };
  });

  // 2. Apply Combo - add free items
  const comboOffers = opts.comboOffers.filter((o) => {
    if (!o.enabled) return false;
    if (o.startDate && o.startDate > today) return false;
    if (o.endDate && o.endDate < today) return false;
    return true;
  });

  let comboSavings = 0;
  for (const combo of comboOffers) {
    const triggerItem = items.find((i) => i.productId === combo.triggerProductId && !i.isComboFree);
    if (!triggerItem) continue;
    const freeProduct = productMap.get(combo.freeProductId);
    if (!freeProduct || freeProduct.stockQuantity <= 0) continue;

    const timesApplicable = Math.floor(triggerItem.quantity / combo.triggerQuantity);
    if (timesApplicable === 0) continue;

    const freeQtyToAdd = timesApplicable * combo.freeQuantity;
    comboSavings += freeProduct.sellingPrice * freeQtyToAdd;

    const existingIdx = items.findIndex(
      (i) => i.productId === combo.freeProductId && i.isComboFree && i.comboOfferName === combo.name
    );
    if (existingIdx >= 0) {
      const existing = items[existingIdx];
      items = items.map((it, idx) =>
        idx === existingIdx ? { ...it, quantity: existing.quantity + freeQtyToAdd, total: 0 } : it
      );
    } else {
      items = [
        ...items,
        {
          productId: freeProduct.id,
          productName: freeProduct.name,
          productImageUrl: freeProduct.imageUrl,
          quantity: freeQtyToAdd,
          unitPrice: 0,
          total: 0,
          isComboFree: true,
          comboOfferName: combo.name
        }
      ];
    }
  }

  // 3. Apply Bundle - when all products in a bundle are in cart
  let bundleSavings = 0;
  const bundleDeals = opts.bundleDeals.filter((o) => {
    if (!o.enabled) return false;
    if (o.startDate && o.startDate > today) return false;
    if (o.endDate && o.endDate < today) return false;
    return true;
  });

  for (const bundle of bundleDeals) {
    const bundleProductIds = [...new Set(bundle.productIds)];
    const cartProductIds = new Set(items.filter((i) => !i.isComboFree).map((i) => i.productId));
    const allPresent = bundleProductIds.every((id) => cartProductIds.has(id));
    if (!allPresent) continue;

    // Calculate original total for bundle products
    let originalBundleTotal = 0;
    const bundleItems = items.filter(
      (i) => bundle.productIds.includes(i.productId) && !i.isComboFree && !i.bundleDealId
    );
    for (const bi of bundleItems) {
      originalBundleTotal += bi.total;
    }
    if (originalBundleTotal <= 0) continue;

    const savings = originalBundleTotal - bundle.bundlePrice;
    if (savings <= 0) continue;

    bundleSavings += savings;
    // Proportional price reduction - simplify: just mark and we'll use breakdown
    const ratio = bundle.bundlePrice / originalBundleTotal;
    items = items.map((i) => {
      if (bundle.productIds.includes(i.productId) && !i.isComboFree && !i.bundleDealId) {
        const newTotal = Math.round(i.total * ratio * 100) / 100;
        return { ...i, total: newTotal, unitPrice: newTotal / i.quantity, bundleDealId: bundle.id };
      }
      return i;
    });
  }

  // 4. Apply Bulk discount (on top of promo price)
  let bulkDiscount = 0;
  items = items.map((item) => {
    if (item.isComboFree) return item;
    const product = productMap.get(item.productId);
    if (!product) return item;
    const bulk = applyBulkRule(product, item.quantity, opts.bulkRules, today);
    if (!bulk) return item;
    const newUnitPrice = Math.max(0, item.unitPrice - bulk.savingsPerUnit);
    const newTotal = Math.round(newUnitPrice * item.quantity * 100) / 100;
    bulkDiscount += (item.unitPrice - newUnitPrice) * item.quantity;
    return {
      ...item,
      unitPrice: newUnitPrice,
      total: newTotal,
      bulkDiscountLabel: bulk.savingsPerUnit
    };
  });

  // 5. Product/Category promo savings (from step 1)
  let productPromoSavings = 0;
  for (const item of items) {
    if (item.isComboFree) continue;
    const product = productMap.get(item.productId);
    if (product) productPromoSavings += product.sellingPrice * item.quantity - item.total;
  }
  productPromoSavings = Math.max(0, productPromoSavings);

  // 6. Subtotal after all item-level discounts
  const subtotal = Math.round(items.reduce((s, i) => s + i.total, 0) * 100) / 100;

  // 7. Coupon (on subtotal)
  let couponDiscount = 0;
  if (opts.coupon) {
    if (subtotal >= opts.coupon.minCartValue) {
      couponDiscount =
        opts.coupon.discountType === "percentage"
          ? Math.round(((subtotal * opts.coupon.discountValue) / 100) * 100) / 100
          : Math.min(opts.coupon.discountValue, subtotal);
    }
  }

  // 8. Manual discount (POS level)
  let manualDiscount = opts.manualDiscount ?? 0;
  if (opts.manualDiscountType && opts.manualDiscountValue != null) {
    if (opts.manualDiscountType === "percentage") {
      manualDiscount = (subtotal * opts.manualDiscountValue) / 100;
    } else {
      manualDiscount = Math.min(opts.manualDiscountValue, subtotal);
    }
  }

  // 9. Pre-loyalty total
  let preLoyalty = subtotal - couponDiscount - manualDiscount;
  preLoyalty = Math.max(0, preLoyalty);

  // 10. Loyalty redemption (apply last)
  const loyaltyRedeemed = Math.min(
    opts.loyaltyRedeemAmount,
    preLoyalty,
    preLoyalty // Can't reduce below 0
  );
  const finalPreTax = Math.max(0, preLoyalty - loyaltyRedeemed);

  // 11. Tax on final amount
  const taxAmount = Math.round(((finalPreTax * opts.taxRate) / 100) * 100) / 100;
  const finalTotal = Math.round((finalPreTax + taxAmount) * 100) / 100;

  const totalSavings =
    productPromoSavings +
    bulkDiscount +
    comboSavings +
    bundleSavings +
    couponDiscount +
    loyaltyRedeemed +
    manualDiscount;

  return {
    items,
    subtotal,
    breakdown: {
      productPromo: Math.round(productPromoSavings * 100) / 100,
      bulkDiscount: Math.round(bulkDiscount * 100) / 100,
      comboSavings: Math.round(comboSavings * 100) / 100,
      bundleSavings: Math.round(bundleSavings * 100) / 100,
      couponDiscount,
      loyaltyRedeemed,
      totalSavings: Math.round(totalSavings * 100) / 100
    },
    preTaxTotal: finalPreTax,
    taxAmount,
    finalTotal
  };
}
