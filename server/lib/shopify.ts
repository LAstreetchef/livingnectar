const SHOPIFY_STORE_DOMAIN = "living-nectar.myshopify.com";

interface LineItem {
  variantId: string;
  quantity: number;
}

interface CheckoutCreateResponse {
  data: {
    checkoutCreate: {
      checkout: {
        id: string;
        webUrl: string;
      } | null;
      checkoutUserErrors: Array<{
        field: string[];
        message: string;
      }>;
    };
  };
}

export async function createShopifyCheckout(lineItems: LineItem[]): Promise<{ checkoutUrl: string }> {
  const storefrontAccessToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

  if (!storefrontAccessToken) {
    throw new Error("Shopify Storefront Access Token not configured");
  }

  const formattedLineItems = lineItems.map(item => ({
    variantId: item.variantId.startsWith("gid://")
      ? item.variantId
      : `gid://shopify/ProductVariant/${item.variantId}`,
    quantity: item.quantity,
  }));

  const mutation = `
    mutation checkoutCreate($input: CheckoutCreateInput!) {
      checkoutCreate(input: $input) {
        checkout {
          id
          webUrl
        }
        checkoutUserErrors {
          field
          message
        }
      }
    }
  `;

  const response = await fetch(`https://${SHOPIFY_STORE_DOMAIN}/api/2024-01/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
    },
    body: JSON.stringify({
      query: mutation,
      variables: {
        input: {
          lineItems: formattedLineItems,
        },
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Shopify API error:", errorText);
    throw new Error("Failed to create Shopify checkout");
  }

  const result: CheckoutCreateResponse = await response.json();

  if (result.data.checkoutCreate.checkoutUserErrors.length > 0) {
    const errors = result.data.checkoutCreate.checkoutUserErrors;
    console.error("Shopify checkout errors:", errors);
    throw new Error(errors[0].message);
  }

  if (!result.data.checkoutCreate.checkout) {
    throw new Error("Failed to create checkout");
  }

  return {
    checkoutUrl: result.data.checkoutCreate.checkout.webUrl,
  };
}

export async function getShopifyProducts() {
  const storefrontAccessToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

  if (!storefrontAccessToken) {
    throw new Error("Shopify Storefront Access Token not configured");
  }

  const query = `
    query {
      products(first: 50) {
        edges {
          node {
            id
            title
            handle
            description
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
            images(first: 1) {
              edges {
                node {
                  url
                  altText
                }
              }
            }
            variants(first: 10) {
              edges {
                node {
                  id
                  title
                  price {
                    amount
                    currencyCode
                  }
                  availableForSale
                }
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch(`https://${SHOPIFY_STORE_DOMAIN}/api/2024-01/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
    },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Shopify API error:", errorText);
    throw new Error("Failed to fetch products from Shopify");
  }

  const result = await response.json();
  return result.data.products.edges.map((edge: any) => edge.node);
}
