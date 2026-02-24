/**
 * Product image utilities - fallback and placeholder handling
 */

export const PRODUCT_IMAGES: Record<string, string> = {
  apples: "/images/products/apple.svg",
  tomatoes: "/images/products/tomato.svg",
  "milk 1l": "/images/products/milk.svg",
  "cola 500ml": "/images/products/cola.svg",
  "chips pack": "/images/products/chips.svg",
  banana: "/images/products/banana.svg",
  bread: "/images/products/bread.svg",
  rice: "/images/products/rice.svg",
  shampoo: "/images/products/shampoo.svg",
  soap: "/images/products/soap.svg",
  "cooking oil": "/images/products/oil.svg",
  biscuits: "/images/products/biscuits.svg",
  "soft drinks": "/images/products/soft-drinks.svg"
};

export function getProductImageUrl(name: string, customUrl?: string): string {
  if (customUrl) return customUrl;
  const key = name.toLowerCase().trim();
  return PRODUCT_IMAGES[key] || "/images/products/placeholder.svg";
}

export const PLACEHOLDER_IMAGE = "/images/products/placeholder.svg";
