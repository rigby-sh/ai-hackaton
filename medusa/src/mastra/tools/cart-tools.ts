import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { medusaHeaders } from "../utils/medusa-client";

const MEDUSA_URL = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";
const regionId = process.env.MEDUSA_REGION_ID;

if (!regionId) {
  throw new Error("MEDUSA_REGION_ID environment variable is required");
}

interface CartLineItem {
  id: string;
  title: string;
  variant_id: string;
  quantity: number;
  unit_price: number;
  total: number;
}

interface Cart {
  id: string;
  items: CartLineItem[];
  total: number;
  subtotal: number;
  region_id: string;
}

const getCartImpl = async (cartId: string) => {
  const response = await fetch(`${MEDUSA_URL}/store/carts/${cartId}`, {
    headers: medusaHeaders,
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch cart: ${response.statusText}`);
  }

  const data = (await response.json()) as { cart: Cart };
  return data.cart;
};

// Tool to get current cart contents
export const getCartTool = createTool({
  id: "get-cart",
  description:
    "Get the current cart contents including all items, quantities, and prices",
  inputSchema: z.object({
    cartId: z.string().describe("The cart ID"),
  }),
  outputSchema: z.object({
    cart: z.object({
      id: z.string(),
      items: z.array(
        z.object({
          id: z.string(),
          title: z.string(),
          variant_id: z.string(),
          quantity: z.number(),
          unit_price: z.number(),
          total: z.number(),
        })
      ),
      total: z.number(),
      subtotal: z.number(),
    }),
  }),
  execute: async ({ context }) => {
    return {
      cart: await getCartImpl(context.cartId),
    };
  },
});

// Tool to add item to cart
export const addToCartTool = createTool({
  id: "add-to-cart",
  description:
    "Add a product variant to the cart. CRITICAL: Use the variant ID (from variants array), NOT the product ID. Each product has multiple variants (sizes/options), and you must specify which variant to add.",
  inputSchema: z.object({
    cartId: z.string().describe("The cart ID"),
    variantId: z
      .string()
      .describe(
        "The product VARIANT ID to add (get this from the variants array in search results, NOT the productId)"
      ),
    quantity: z.number().default(1).describe("Quantity to add (default: 1)"),
    parentLineItemId: z
      .string()
      .nullable()
      .optional()
      .describe(
        "The parent line item ID. If the product is a modifier group, this is the line item ID of the parent product or parent modiifer group."
      ),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    lineItemId: z.string(),
    message: z.string(),
  }),
  execute: async ({ context }) => {
    console.log({
      variant_id: context.variantId,
      quantity: context.quantity,
      parent_line_item_id: context.parentLineItemId,
    });
    const response = await fetch(
      `${MEDUSA_URL}/store/v2/cart/${context.cartId}/line-items`,
      {
        method: "POST",
        headers: medusaHeaders,
        body: JSON.stringify({
          variant_id: context.variantId,
          quantity: context.quantity,
          parent_line_item_id: context.parentLineItemId,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to add to cart: ${error}`);
    }

    const cart = await getCartImpl(context.cartId);

    console.log(
      cart.items.find(
        (item) =>
          item.variant_id === context.variantId &&
          (!!context.parentLineItemId
            ? item.id === context.parentLineItemId
            : true)
      )?.id
    );
    return {
      success: true,
      lineItemId: cart.items.find(
        (item) =>
          item.variant_id === context.variantId &&
          (!!context.parentLineItemId
            ? item.id === context.parentLineItemId
            : true)
      )?.id,
      message: `Added ${context.quantity} item(s) to cart`,
    };
  },
});

// Tool to update cart item quantity
export const updateCartItemTool = createTool({
  id: "update-cart-item",
  description: "Update the quantity of an item in the cart",
  inputSchema: z.object({
    cartId: z.string().describe("The cart ID"),
    lineItemId: z.string().describe("The line item ID to update"),
    quantity: z.number().describe("New quantity (0 to remove)"),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    cart: z.object({
      id: z.string(),
      items: z.array(
        z.object({
          id: z.string(),
          title: z.string(),
          variant_id: z.string(),
          quantity: z.number(),
          unit_price: z.number(),
          total: z.number(),
        })
      ),
      total: z.number(),
      subtotal: z.number(),
    }),
    message: z.string(),
  }),
  execute: async ({ context }) => {
    const response = await fetch(
      `${MEDUSA_URL}/store/carts/${context.cartId}/line-items/${context.lineItemId}`,
      {
        method: "POST",
        headers: medusaHeaders,
        body: JSON.stringify({
          quantity: context.quantity,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to update cart item: ${error}`);
    }

    const data = await response.json();
    return {
      success: true,
      cart: data.cart,
      message: `Updated item quantity to ${context.quantity}`,
    };
  },
});

// Tool to remove item from cart
export const removeFromCartTool = createTool({
  id: "remove-from-cart",
  description: "Remove an item from the cart completely",
  inputSchema: z.object({
    cartId: z.string().describe("The cart ID"),
    lineItemId: z.string().describe("The line item ID to remove"),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    cart: z.object({
      id: z.string(),
      items: z.array(
        z.object({
          id: z.string(),
          title: z.string(),
          variant_id: z.string(),
          quantity: z.number(),
          unit_price: z.number(),
          total: z.number(),
        })
      ),
      total: z.number(),
      subtotal: z.number(),
    }),
    message: z.string(),
  }),
  execute: async ({ context }) => {
    const response = await fetch(
      `${MEDUSA_URL}/store/v2/cart/${context.cartId}/line-items/${context.lineItemId}`,
      {
        method: "DELETE",
        headers: medusaHeaders,
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to remove from cart: ${error}`);
    }

    const data = await response.json();
    return {
      success: true,
      cart: data.cart,
      message: "Item removed from cart",
    };
  },
});

export const createCartImpl = async () => {
  const response = await fetch(`${MEDUSA_URL}/store/carts`, {
    method: "POST",
    headers: medusaHeaders,
    body: JSON.stringify({
      region_id: regionId,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create cart: ${response.statusText}`);
  }

  const data = (await response.json()) as { cart: Cart };
  return data;
};

export const createCartTool = createTool({
  id: "create-cart",
  description: "Create a new shopping cart",
  inputSchema: z.object({}),
  outputSchema: z.object({
    cart: z.object({
      id: z.string(),
      items: z.array(z.any()),
      total: z.number(),
      subtotal: z.number(),
    }),
  }),
  execute: async () => {
    const data = await createCartImpl();
    return data;
  },
});

export const completeCartTool = createTool({
  id: "complete-cart",
  description: "Complete the cart",
  inputSchema: z.object({
    cartId: z.string().describe("The cart ID"),
  }),
  outputSchema: z.object({
    success: z.boolean(),
  }),
  execute: async ({ context }) => {
    const response = await fetch(
      `${MEDUSA_URL}/store/v2/cart/${context.cartId}/complete`,
      {
        method: "POST",
        headers: medusaHeaders,
      }
    );

    console.log(await response.json());

    return {
      success: response.ok,
    };
  },
});
