const SHOPIFY_STORE_DOMAIN = "living-nectar.myshopify.com";
const SHOPIFY_API_VERSION = "2024-10";

interface LineItem {
  variantId: string;
  quantity: number;
}

interface CartCreateResponse {
  data: {
    cartCreate: {
      cart: {
        id: string;
        checkoutUrl: string;
      } | null;
      userErrors: Array<{
        field: string[];
        message: string;
      }>;
    };
  };
  errors?: Array<{ message: string }>;
}

interface ProductsResponse {
  data?: {
    products: {
      edges: Array<{
        node: any;
      }>;
    };
  };
  errors?: Array<{ message: string }>;
}

export async function createShopifyCheckout(lineItems: LineItem[]): Promise<{ checkoutUrl: string }> {
  const storefrontAccessToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

  if (!storefrontAccessToken) {
    throw new Error("Shopify Storefront Access Token not configured");
  }

  const formattedLines = lineItems.map(item => ({
    merchandiseId: item.variantId.startsWith("gid://")
      ? item.variantId
      : `gid://shopify/ProductVariant/${item.variantId}`,
    quantity: item.quantity,
  }));

  const mutation = `
    mutation cartCreate($input: CartInput!) {
      cartCreate(input: $input) {
        cart {
          id
          checkoutUrl
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const response = await fetch(`https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
    },
    body: JSON.stringify({
      query: mutation,
      variables: {
        input: {
          lines: formattedLines,
        },
      },
    }),
  });

  const responseText = await response.text();
  
  if (!response.ok) {
    console.error("Shopify API error (status", response.status, "):", responseText);
    throw new Error("Failed to create Shopify cart");
  }

  let result: CartCreateResponse;
  try {
    result = JSON.parse(responseText);
  } catch (e) {
    console.error("Failed to parse Shopify response:", responseText);
    throw new Error("Invalid response from Shopify");
  }

  if (result.errors && result.errors.length > 0) {
    console.error("Shopify GraphQL errors:", result.errors);
    throw new Error(result.errors[0].message || "Shopify API error");
  }

  if (result.data.cartCreate.userErrors.length > 0) {
    const errors = result.data.cartCreate.userErrors;
    console.error("Shopify cart errors:", errors);
    throw new Error(errors[0].message);
  }

  if (!result.data.cartCreate.cart) {
    throw new Error("Failed to create cart");
  }

  return {
    checkoutUrl: result.data.cartCreate.cart.checkoutUrl,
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

  const response = await fetch(`https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
    },
    body: JSON.stringify({ query }),
  });

  const responseText = await response.text();

  if (!response.ok) {
    console.error("Shopify API error (status", response.status, "):", responseText);
    throw new Error("Failed to fetch products from Shopify");
  }

  let result: ProductsResponse;
  try {
    result = JSON.parse(responseText);
  } catch (e) {
    console.error("Failed to parse Shopify response:", responseText);
    throw new Error("Invalid response from Shopify");
  }

  if (result.errors && result.errors.length > 0) {
    console.error("Shopify GraphQL errors:", result.errors);
    throw new Error(result.errors[0].message || "Shopify API error");
  }

  if (!result.data?.products) {
    console.error("Unexpected Shopify response structure:", result);
    throw new Error("Invalid product data from Shopify");
  }

  return result.data.products.edges.map((edge: any) => edge.node);
}
