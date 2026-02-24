/**
 * Promotion utilities - discount calculation and display
 */

import type { Promotion, ProductCategory } from "@/store/grocery-store";

export function calculateDiscountedPrice(
  originalPrice: number,
  promotion: Promotion
): { finalPrice: number; savings: number; label: string } {
  let finalPrice = originalPrice;
  let savings = 0;
  let label = "";

  if (promotion.discountType === "percentage") {
    savings = (originalPrice * promotion.discountValue) / 100;
    finalPrice = Math.max(0, originalPrice - savings);
    label = `${promotion.discountValue}% OFF`;
  } else {
    savings = Math.min(promotion.discountValue, originalPrice);
    finalPrice = Math.max(0, originalPrice - savings);
    label = `₹${promotion.discountValue} OFF`;
  }

  return { finalPrice, savings, label };
}

export function getPromotionLabel(promotion: Promotion): string {
  if (promotion.discountType === "percentage") {
    return `${promotion.discountValue}% OFF`;
  }
  return `₹${promotion.discountValue} OFF`;
}

export function formatCountdown(endDate: string): string {
  const end = new Date(endDate);
  const now = new Date();
  const diff = end.getTime() - now.getTime();
  if (diff <= 0) return "Ended";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h left`;
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${mins}m left`;
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  fruits: "Fruits",
  vegetables: "Vegetables",
  dairy: "Dairy",
  beverages: "Beverages",
  snacks: "Snacks",
  bakery: "Bakery",
  frozen: "Frozen",
  household: "Household",
  personal_care: "Personal Care",
  other: "Other"
};
