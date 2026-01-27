import { apiRequest } from "./queryClient";

export interface LineItem {
  variantId: string;
  quantity: number;
}

export async function initiateShopifyCheckout(lineItems: LineItem[]): Promise<void> {
  const response = await apiRequest("POST", "/api/checkout", { lineItems });
  const data = await response.json();
  
  if (data.checkoutUrl) {
    window.location.href = data.checkoutUrl;
  } else {
    throw new Error("Failed to get checkout URL");
  }
}

export async function fetchShopifyProducts() {
  const response = await fetch("/api/products", { credentials: "include" });
  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }
  return response.json();
}
