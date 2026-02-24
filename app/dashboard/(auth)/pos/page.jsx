"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  Barcode,
  QrCode,
  User,
  Tag,
  Award
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGroceryStore } from "@/store/grocery-store";
import { calculateDiscountedPrice } from "@/lib/promotions";
import { computeCart } from "@/lib/discount-engine";
import { useGroceryAuth } from "@/contexts/grocery-auth-provider";
import { ProductImage } from "@/components/ui/product-image";
import { PosQrScanner } from "@/components/pos-qr-scanner";
import { PosVariableQtyModal } from "@/components/pos-variable-qty-modal";
import { toast } from "sonner";

const GST_RATE = 18;
const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "fruits", label: "Fruits" },
  { id: "vegetables", label: "Vegetables" },
  { id: "dairy", label: "Dairy" },
  { id: "beverages", label: "Beverages" },
  { id: "snacks", label: "Snacks" },
  { id: "bakery", label: "Bakery" },
  { id: "household", label: "Household" },
  { id: "other", label: "Other" }
];

const PAYMENT_OPTIONS = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "card", label: "Card" }
];

function getStockStatus(product) {
  if (product.stockQuantity <= 0)
    return { label: "Out", variant: "destructive", className: "bg-red-100 text-red-700" };
  if (product.stockQuantity <= product.lowStockThreshold)
    return { label: "Low", variant: "warning", className: "bg-amber-100 text-amber-800" };
  return { label: "In Stock", variant: "success", className: "bg-green-100 text-green-700" };
}

export default function POSPage() {
  const { user } = useGroceryAuth();
  const products = useGroceryStore((s) => s.products);
  const addSale = useGroceryStore((s) => s.addSale);
  const getEffectivePromotion = useGroceryStore((s) => s.getEffectivePromotion);
  const getActiveComboOffers = useGroceryStore((s) => s.getActiveComboOffers);
  const getActiveBundleDeals = useGroceryStore((s) => s.getActiveBundleDeals);
  const getActiveBulkRules = useGroceryStore((s) => s.getActiveBulkRules);
  const getCouponByCode = useGroceryStore((s) => s.getCouponByCode);
  const getCustomerByPhone = useGroceryStore((s) => s.getCustomerByPhone);
  const addCustomer = useGroceryStore((s) => s.addCustomer);
  const addLoyaltyPoints = useGroceryStore((s) => s.addLoyaltyPoints);
  const redeemLoyaltyPoints = useGroceryStore((s) => s.redeemLoyaltyPoints);
  const incrementCouponUsage = useGroceryStore((s) => s.incrementCouponUsage);
  const getLoyaltySettings = useGroceryStore((s) => s.getLoyaltySettings);
  const getActivePromotions = useGroceryStore((s) => s.getActivePromotions);

  const [search, setSearch] = useState("");
  const [barcodeInput, setBarcodeInput] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [cart, setCart] = useState([]); // raw: productId, productName, productImageUrl, quantity, unitPrice, total
  const [discountType, setDiscountType] = useState("percentage");
  const [discountValue, setDiscountValue] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [invoiceRef, setInvoiceRef] = useState(null);
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerPhone, setCustomerPhone] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponInput, setCouponInput] = useState("");
  const [loyaltyRedeemAmount, setLoyaltyRedeemAmount] = useState(0);
  const [variableQtyProduct, setVariableQtyProduct] = useState(null);

  const hasHotDeal = useMemo(() => {
    const combos = getActiveComboOffers();
    const bundles = getActiveBundleDeals();
    const promoIds = new Set();
    getActivePromotions().forEach((p) => {
      if (p.type === "product" && p.productId) promoIds.add(p.productId);
    });
    return (productId, category) => {
      if (promoIds.has(productId)) return true;
      const catPromo = getActivePromotions().find(
        (p) => p.type === "category" && p.category === category
      );
      if (catPromo) return true;
      if (combos.some((c) => c.triggerProductId === productId || c.freeProductId === productId))
        return true;
      if (bundles.some((b) => b.productIds.includes(productId))) return true;
      return false;
    };
  }, [getActiveComboOffers, getActiveBundleDeals, getActivePromotions]);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => p.stockQuantity > 0);
    if (categoryFilter !== "all") list = list.filter((p) => p.category === categoryFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.barcode && p.barcode.includes(q))
      );
    }
    return list;
  }, [products, categoryFilter, search]);

  const handleBarcodeSubmit = () => {
    if (!barcodeInput.trim()) return;
    const product = findProductByCode(barcodeInput.trim());
    if (product && product.stockQuantity > 0) {
      addToCart(product);
      setBarcodeInput("");
    } else if (barcodeInput.trim()) {
      toast.error("Product not found for barcode");
    }
  };

  const findProductByCode = (code) => {
    const byId = products.find((p) => p.id === code);
    if (byId) return byId;
    const byBarcode = products.find((p) => p.barcode && p.barcode === code);
    return byBarcode || null;
  };

  const handleQrScan = (decodedText) => {
    let product = null;
    try {
      const parsed = JSON.parse(decodedText);
      if (parsed.id) product = findProductByCode(parsed.id);
      else if (parsed.barcode) product = findProductByCode(parsed.barcode);
      else if (parsed.name && typeof parsed.price === "number") {
        const customId = `custom-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        setCart((prev) => [
          ...prev,
          {
            productId: customId,
            productName: parsed.name,
            productImageUrl: parsed.imageUrl || undefined,
            quantity: 1,
            unitPrice: parsed.price,
            total: parsed.price
          }
        ]);
        toast.success(`Added: ${parsed.name}`);
        return;
      }
    } catch {
      product = findProductByCode(decodedText.trim());
    }
    if (product && product.stockQuantity > 0) {
      addToCart(product);
      toast.success(`Added: ${product.name}`);
    } else {
      toast.error("Product not found for QR code");
    }
  };

  const needsVariableEntry = (p) => {
    const t = p?.pricingType ?? "fixed";
    return t === "weight" || t === "volume" || t === "amount";
  };

  const addToCart = (product, variableOpts) => {
    if (needsVariableEntry(product) && !variableOpts) {
      setVariableQtyProduct(product);
      return;
    }
    const qty = variableOpts?.quantity ?? 1;
    const total = variableOpts?.total ?? product.sellingPrice * qty;
    const unitDisplay = variableOpts?.unitDisplay;
    const unitPrice = variableOpts ? total / qty : product.sellingPrice;

    const existing = cart.find(
      (c) => c.productId === product.id && !c.productId?.startsWith?.("custom-")
    );
    if (existing) {
      const newQty = existing.quantity + qty;
      if (newQty > product.stockQuantity) {
        toast.error("Not enough stock");
        return;
      }
      const newTotal = Math.round((existing.total + total) * 100) / 100;
      const newUnitDisplay = unitDisplay
        ? `${Number(newQty).toFixed(2)} ${(product.unit || "").toLowerCase()}`
        : undefined;
      setCart(
        cart.map((c) =>
          c.productId === product.id
            ? {
                ...c,
                quantity: newQty,
                total: newTotal,
                unitPrice: newTotal / newQty,
                unitDisplay: newUnitDisplay
              }
            : c
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: product.id,
          productName: product.name,
          productImageUrl: product.imageUrl,
          quantity: qty,
          unitPrice,
          total,
          unitDisplay
        }
      ]);
    }
    if (variableOpts) toast.success(`Added: ${product.name} (${variableOpts.unitDisplay})`);
  };

  const handleVariableAdd = (opts) => {
    if (variableQtyProduct) {
      addToCart(variableQtyProduct, opts);
      setVariableQtyProduct(null);
    }
  };

  const updateQty = (productId, delta) => {
    const item = cart.find((c) => c.productId === productId);
    if (!item) return;
    const product = products.find((p) => p.id === productId);
    const step = needsVariableEntry(product) ? 0.1 : 1;
    const newQty = Math.max(
      0,
      Math.min(product?.stockQuantity || 999, item.quantity + delta * step)
    );
    const roundedQty = Math.round(newQty * 100) / 100;
    if (roundedQty === 0) setCart(cart.filter((c) => c.productId !== productId));
    else {
      const unit = product?.unit || "";
      const unitDisplay = needsVariableEntry(product)
        ? `${roundedQty} ${unit}`.trim()
        : item.unitDisplay;
      setCart(
        cart.map((c) =>
          c.productId === productId
            ? {
                ...c,
                quantity: roundedQty,
                total: Math.round(c.unitPrice * roundedQty * 100) / 100,
                unitDisplay
              }
            : c
        )
      );
    }
  };

  const catalogCartItems = cart.map((c) => ({
    productId: c.productId,
    productName: c.productName,
    productImageUrl: c.productImageUrl,
    quantity: c.quantity,
    unitPrice: c.unitPrice,
    total: c.total,
    unitDisplay: c.unitDisplay
  }));

  const maxLoyaltyRedeem = selectedCustomer
    ? selectedCustomer.loyaltyPoints * getLoyaltySettings().redemptionValue
    : 0;

  const cartResult = useMemo(() => {
    return computeCart(catalogCartItems, products, {
      promotions: getActivePromotions(),
      comboOffers: getActiveComboOffers(),
      bundleDeals: getActiveBundleDeals(),
      bulkRules: getActiveBulkRules(),
      coupon: appliedCoupon,
      loyaltyRedeemAmount: Math.min(loyaltyRedeemAmount, maxLoyaltyRedeem),
      taxRate: GST_RATE,
      manualDiscountType: discountType,
      manualDiscountValue: discountValue
    });
  }, [
    cart,
    products,
    appliedCoupon,
    selectedCustomer,
    loyaltyRedeemAmount,
    maxLoyaltyRedeem,
    discountType,
    discountValue,
    getActivePromotions,
    getActiveComboOffers,
    getActiveBundleDeals,
    getActiveBulkRules,
    getLoyaltySettings
  ]);

  const displayItems = cartResult.items;
  const { breakdown, finalTotal, taxAmount } = cartResult;

  const removeFromCart = (productId) => {
    setCart(cart.filter((c) => c.productId !== productId));
  };

  const applyCoupon = () => {
    const c = getCouponByCode(couponInput.trim());
    if (c) {
      setAppliedCoupon(c);
      toast.success(`Coupon ${c.code} applied!`);
    } else {
      toast.error("Invalid or expired coupon");
    }
  };

  const lookupCustomer = () => {
    const c = getCustomerByPhone(customerPhone.trim());
    if (c) {
      setSelectedCustomer(c);
      setLoyaltyRedeemAmount(0);
      toast.success(`Customer: ${c.name}`);
    } else {
      const name = prompt("New customer - Enter name:");
      if (name) {
        const newC = addCustomer({ name, phone: customerPhone.trim() });
        setSelectedCustomer(newC);
        toast.success("Customer added");
      }
    }
  };

  const completeSale = () => {
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    const loyaltyToRedeem = Math.min(
      loyaltyRedeemAmount,
      selectedCustomer ? selectedCustomer.loyaltyPoints * getLoyaltySettings().redemptionValue : 0
    );
    if (selectedCustomer && loyaltyToRedeem > 0) {
      const pointsToRedeem = Math.ceil(loyaltyToRedeem / getLoyaltySettings().redemptionValue);
      if (pointsToRedeem <= selectedCustomer.loyaltyPoints)
        redeemLoyaltyPoints(selectedCustomer.id, pointsToRedeem);
    }
    if (appliedCoupon) incrementCouponUsage(appliedCoupon.id);
    const sale = addSale({
      items: displayItems,
      subtotal: cartResult.subtotal,
      taxRate: GST_RATE,
      taxAmount: cartResult.taxAmount,
      discountType: discountType === "percentage" ? "percentage" : "flat",
      discountValue,
      discountAmount: cartResult.breakdown.totalSavings,
      total: cartResult.finalTotal,
      paymentMethod,
      createdBy: user?.id,
      customerId: selectedCustomer?.id,
      couponCode: appliedCoupon?.code,
      couponDiscount: cartResult.breakdown.couponDiscount,
      loyaltyRedeemed: loyaltyToRedeem,
      promoBreakdown: {
        productPromo: cartResult.breakdown.productPromo,
        bulkDiscount: cartResult.breakdown.bulkDiscount,
        comboSavings: cartResult.breakdown.comboSavings,
        bundleSavings: cartResult.breakdown.bundleSavings
      }
    });
    const pointsEarned =
      Math.floor(cartResult.finalTotal / 100) * getLoyaltySettings().pointsPer100;
    if (selectedCustomer && pointsEarned > 0) addLoyaltyPoints(selectedCustomer.id, pointsEarned);
    toast.success("Sale completed!");
    setInvoiceRef(sale.id);
    setCart([]);
    setDiscountValue(0);
    setAppliedCoupon(null);
    setLoyaltyRedeemAmount(0);
  };

  const printInvoice = (saleId) => {
    const sale = useGroceryStore.getState().getSale(saleId);
    if (!sale) return;
    const cgst = sale.taxAmount / 2;
    const sgst = sale.taxAmount / 2;
    const w = window.open("", "_blank");
    w.document.write(`
      <!DOCTYPE html><html><head><title>Invoice</title>
      <style>body{font-family:sans-serif;padding:24px;max-width:400px;margin:0 auto}
      h1{font-size:18px}h2{font-size:24px;margin:16px 0}
      table{width:100%;border-collapse:collapse}th,td{padding:8px;text-align:left;border-bottom:1px solid #eee}
      .r{text-align:right}.total{font-weight:bold;font-size:20px;color:#16A34A}</style></head><body>
      <h1>Grocery Store - Invoice</h1>
      <p>${new Date(sale.createdAt).toLocaleString()}</p>
      <p>#${sale.id.slice(-8).toUpperCase()}</p>
      <table><tr><th>Item</th><th>Qty</th><th class="r">Price</th><th class="r">Total</th></tr>
      ${sale.items.map((i) => `<tr><td>${i.productName}${i.unitDisplay ? ` (${i.unitDisplay})` : ""}</td><td>${i.unitDisplay || i.quantity}</td><td class="r">₹${i.unitPrice}</td><td class="r">₹${i.total.toFixed(2)}</td></tr>`).join("")}
      </table>
      <p>Subtotal: ₹${sale.subtotal.toFixed(2)}</p>
      <p>CGST (9%): ₹${cgst.toFixed(2)}</p>
      <p>SGST (9%): ₹${sgst.toFixed(2)}</p>
      ${sale.discountAmount > 0 ? `<p>Discount: -₹${sale.discountAmount.toFixed(2)}</p>` : ""}
      <p class="total">GRAND TOTAL: ₹${sale.total.toFixed(2)}</p>
      <p>Payment: ${sale.paymentMethod.toUpperCase()}</p>
      <p style="margin-top:24px;font-size:12px;color:#666">Thank you!</p></body></html>
    `);
    w.document.close();
    w.print();
    w.close();
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] min-h-[600px] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg">
      {/* ─── LEFT: Product Selection ─── */}
      <div className="flex w-[58%] flex-col bg-slate-50 text-gray-900">
        <div className="border-b border-slate-200 p-4">
          <h2 className="mb-3 text-lg font-bold text-gray-800">Product Selection</h2>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-10 text-gray-800 placeholder-gray-500 focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A] focus:outline-none"
              />
            </div>
            <div className="relative w-44">
              <Barcode className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Barcode"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleBarcodeSubmit()}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-10 text-gray-800 placeholder-gray-500 focus:border-[#16A34A] focus:outline-none"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="default"
              className="shrink-0 rounded-xl border-slate-300 bg-white px-4 hover:bg-slate-50"
              onClick={() => setQrScannerOpen(true)}>
              <QrCode className="mr-2 h-5 w-5 text-[#16A34A]" />
              Scan QR
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap gap-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  categoryFilter === cat.id
                    ? "bg-[#16A34A] text-white"
                    : "border border-slate-200 bg-white text-gray-700 hover:bg-slate-100"
                }`}>
                {cat.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((p) => {
              const status = getStockStatus(p);
              const promo = getEffectivePromotion(p.id, p.category);
              const { finalPrice, label } = promo
                ? calculateDiscountedPrice(p.sellingPrice, promo)
                : { finalPrice: p.sellingPrice, label: "" };
              const hasDiscount = promo && finalPrice < p.sellingPrice;
              const isClearance = p.isClearance;
              const isHotDeal = hasHotDeal(p.id, p.category) || hasDiscount || isClearance;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addToCart(p)}
                  className={`group relative flex flex-col items-center rounded-2xl border-2 p-4 transition-all hover:scale-[1.02] hover:shadow-lg active:scale-[0.98] ${
                    isClearance
                      ? "border-orange-300 bg-orange-50/50 hover:border-orange-500"
                      : hasDiscount
                        ? "border-amber-200 bg-amber-50/30 hover:border-[#16A34A]"
                        : isHotDeal
                          ? "border-emerald-200 bg-emerald-50/30 hover:border-[#16A34A]"
                          : "border-slate-200 bg-white hover:border-[#16A34A]"
                  }`}>
                  {isHotDeal && (
                    <span className="absolute top-2 right-2 animate-pulse rounded-full bg-gradient-to-r from-orange-500 to-red-500 px-2 py-0.5 text-xs font-bold text-white shadow-md">
                      {isClearance ? "Clearance" : "Hot Deal"}
                    </span>
                  )}
                  <div className="pos-product-image mb-2 overflow-hidden rounded-xl [&_img]:transition-transform [&_img]:duration-200 group-hover:[&_img]:scale-110">
                    <ProductImage src={p.imageUrl} alt={p.name} size="lg" />
                  </div>
                  <span className="mb-1 line-clamp-2 text-center text-sm font-medium text-gray-800">
                    {p.name}
                  </span>
                  <div className="mb-1 flex flex-col items-center">
                    {hasDiscount ? (
                      <>
                        <span className="text-lg font-bold text-[#16A34A]">₹{finalPrice}</span>
                        <span className="text-xs text-gray-500 line-through">
                          ₹{p.sellingPrice}
                        </span>
                        <span className="text-xs font-medium text-orange-600">{label}</span>
                      </>
                    ) : (
                      <span className="text-lg font-bold text-[#16A34A]">₹{p.sellingPrice}</span>
                    )}
                    {(p.pricingType === "weight" || p.pricingType === "volume") && (
                      <span className="text-xs text-gray-500">
                        /{(p.unit || "kg").toLowerCase()}
                      </span>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}>
                    {status.label}
                  </span>
                </button>
              );
            })}
          </div>
          {filteredProducts.length === 0 && (
            <p className="py-12 text-center text-gray-500">No products found</p>
          )}
        </div>
      </div>

      {/* ─── RIGHT: Billing Panel (White) ─── */}
      <div className="flex w-[42%] min-w-[380px] flex-col bg-white">
        <div className="border-b border-gray-200 p-4">
          <h2 className="text-lg font-bold text-gray-800">Billing</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <p className="text-sm">Cart is empty</p>
              <p className="mt-1 text-xs">Select products to add</p>
            </div>
          ) : (
            <div className="space-y-2">
              {displayItems.map((item, idx) => {
                const isInCart = cart.some(
                  (c) => c.productId === item.productId && !item.isComboFree
                );
                const isComboFree = item.isComboFree;
                return (
                  <div
                    key={item.productId + (isComboFree ? "-free-" + idx : "")}
                    className={`flex items-center gap-3 rounded-xl border p-2 ${isComboFree ? "border-green-200 bg-green-50/50" : "border-gray-200 bg-gray-50"}`}>
                    <ProductImage src={item.productImageUrl} alt={item.productName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-800">
                        {item.productName}
                      </p>
                      {item.comboOfferName && (
                        <p className="text-xs font-medium text-green-600">
                          {item.quantity} {item.productName} added free (Combo Offer)
                        </p>
                      )}
                      {item.promotionLabel && !isComboFree && (
                        <p className="text-xs font-medium text-orange-600">{item.promotionLabel}</p>
                      )}
                      {item.bulkDiscountLabel != null && item.bulkDiscountLabel > 0 && (
                        <p className="text-xs text-amber-600">Bulk Discount Applied</p>
                      )}
                      <p className="text-xs text-gray-500">
                        {(() => {
                          const prod = products.find((x) => x.id === item.productId);
                          const unitSuffix = prod?.unit ? `/${prod.unit}` : "";
                          if (
                            item.originalUnitPrice != null &&
                            item.originalUnitPrice !== item.unitPrice
                          ) {
                            return (
                              <>
                                <span className="text-gray-400 line-through">
                                  ₹{item.originalUnitPrice}
                                </span>{" "}
                                {item.unitDisplay
                                  ? `${item.unitDisplay} × ₹${item.unitPrice}${unitSuffix}`
                                  : `₹${item.unitPrice} × ${item.quantity}`}
                              </>
                            );
                          }
                          if (item.unitDisplay) {
                            return (
                              <>
                                {item.unitDisplay} × ₹{item.unitPrice}
                                {unitSuffix} = ₹{item.total.toFixed(2)}
                              </>
                            );
                          }
                          return (
                            <>
                              ₹{item.unitPrice} × {item.quantity} = ₹{item.total.toFixed(2)}
                            </>
                          );
                        })()}
                      </p>
                    </div>
                    {!isComboFree && isInCart ? (
                      <>
                        <div className="flex items-center gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-gray-200"
                            onClick={() => updateQty(item.productId, -1)}>
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="min-w-[28px] text-center text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-gray-200"
                            onClick={() => updateQty(item.productId, 1)}>
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <span className="min-w-[60px] text-right text-sm font-semibold text-gray-800">
                          ₹{item.total.toFixed(2)}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => removeFromCart(item.productId)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    ) : (
                      <span className="text-sm font-semibold text-green-600">FREE</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 bg-gray-50 p-4">
          {/* Customer & Coupon */}
          <div className="mb-4 space-y-2">
            <div className="flex gap-2">
              <Input
                placeholder="Phone (lookup customer)"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="flex-1 text-sm"
              />
              <Button type="button" variant="outline" size="sm" onClick={lookupCustomer}>
                <User className="h-4 w-4" />
              </Button>
            </div>
            {selectedCustomer && (
              <p className="text-xs text-green-600">
                {selectedCustomer.name} • {selectedCustomer.loyaltyPoints} pts (₹
                {maxLoyaltyRedeem.toFixed(0)} max)
              </p>
            )}
            <div className="flex gap-2">
              <Input
                placeholder="Coupon code"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                className="flex-1 font-mono text-sm"
              />
              <Button type="button" variant="outline" size="sm" onClick={applyCoupon}>
                <Tag className="h-4 w-4" />
              </Button>
            </div>
            {appliedCoupon && (
              <p className="rounded-lg bg-green-50 px-2 py-1.5 text-sm font-medium text-green-700">
                Coupon Applied – You Saved ₹{breakdown.couponDiscount.toFixed(2)}
              </p>
            )}
            {selectedCustomer && maxLoyaltyRedeem > 0 && (
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  max={maxLoyaltyRedeem}
                  placeholder="Redeem ₹"
                  value={loyaltyRedeemAmount || ""}
                  onChange={(e) => setLoyaltyRedeemAmount(Number(e.target.value) || 0)}
                  className="w-24 text-sm"
                />
                <span className="text-xs text-gray-500">Loyalty redeem</span>
              </div>
            )}
          </div>

          {/* Discount breakdown */}
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{cartResult.subtotal.toFixed(2)}</span>
            </div>
            {(breakdown.productPromo > 0 ||
              breakdown.comboSavings > 0 ||
              breakdown.bundleSavings > 0) && (
              <div className="flex justify-between text-green-600">
                <span>Promo Savings</span>
                <span>
                  -₹
                  {(
                    breakdown.productPromo +
                    breakdown.comboSavings +
                    breakdown.bundleSavings
                  ).toFixed(2)}
                </span>
              </div>
            )}
            {breakdown.bulkDiscount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Bulk Discount</span>
                <span>-₹{breakdown.bulkDiscount.toFixed(2)}</span>
              </div>
            )}
            {breakdown.couponDiscount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Coupon Savings</span>
                <span>-₹{breakdown.couponDiscount.toFixed(2)}</span>
              </div>
            )}
            {breakdown.loyaltyRedeemed > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Loyalty Redeemed</span>
                <span>-₹{breakdown.loyaltyRedeemed.toFixed(2)}</span>
              </div>
            )}
            {discountValue > 0 && (
              <div className="flex justify-between text-green-600">
                <span>
                  Extra Discount (
                  {discountType === "percentage" ? `${discountValue}%` : "₹" + discountValue})
                </span>
                <span>
                  -₹
                  {(discountType === "percentage"
                    ? (cartResult.subtotal * discountValue) / 100
                    : Math.min(discountValue, cartResult.subtotal)
                  ).toFixed(2)}
                </span>
              </div>
            )}
            {breakdown.totalSavings > 0 && (
              <div className="mt-2 rounded-lg border border-green-200 bg-green-50 px-2 py-1.5">
                <div className="flex justify-between font-semibold text-green-700">
                  <span>Total Savings</span>
                  <span>-₹{breakdown.totalSavings.toFixed(2)}</span>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2 py-1">
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
                className="rounded border border-amber-300 bg-amber-50 px-2 py-1 text-xs">
                <option value="percentage">%</option>
                <option value="flat">₹ Flat</option>
              </select>
              <input
                type="number"
                min={0}
                value={discountValue || ""}
                onChange={(e) => setDiscountValue(Number(e.target.value) || 0)}
                placeholder="Extra discount"
                className="w-20 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-xs"
              />
            </div>
            <div className="flex justify-between text-gray-600">
              <span>GST ({GST_RATE}%)</span>
              <span>₹{taxAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-4 border-t border-gray-200 pt-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-lg font-bold text-gray-800">Grand Total</span>
              <span className="text-3xl font-bold text-[#16A34A]">
                ₹{cartResult.finalTotal.toFixed(2)}
              </span>
            </div>
            <div className="mb-3">
              <label className="mb-1 block text-xs font-medium text-gray-600">Payment Method</label>
              <div className="flex gap-2">
                {PAYMENT_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    onClick={() => setPaymentMethod(o.value)}
                    className={`flex-1 rounded-xl py-2 text-sm font-medium transition-colors ${
                      paymentMethod === o.value
                        ? "bg-gray-800 text-white"
                        : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                    }`}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            <Button
              className="h-14 w-full rounded-xl bg-[#16A34A] text-lg font-bold text-white hover:bg-[#15803d]"
              onClick={completeSale}
              disabled={cart.length === 0}>
              Complete Sale — ₹{cartResult.finalTotal.toFixed(2)}
            </Button>
            {invoiceRef && (
              <Button
                variant="outline"
                className="mt-2 w-full rounded-xl"
                onClick={() => printInvoice(invoiceRef)}>
                <Printer className="mr-2 h-4 w-4" />
                Print Last Invoice
              </Button>
            )}
          </div>
        </div>
      </div>
      <PosQrScanner
        open={qrScannerOpen}
        onClose={() => setQrScannerOpen(false)}
        onScan={handleQrScan}
      />
      <PosVariableQtyModal
        open={!!variableQtyProduct}
        onClose={() => setVariableQtyProduct(null)}
        product={variableQtyProduct}
        onAdd={handleVariableAdd}
      />
    </div>
  );
}
