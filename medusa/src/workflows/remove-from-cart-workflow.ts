import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  deleteLineItemsWorkflow,
  useRemoteQueryStep,
} from "@medusajs/medusa/core-flows";

export const cartFields = [
  "metadata",
  "id",
  "currency_code",
  "email",
  "created_at",
  "updated_at",
  "completed_at",
  "total",
  "subtotal",
  "tax_total",
  "discount_total",
  "discount_tax_total",
  "original_total",
  "original_tax_total",
  "item_total",
  "item_subtotal",
  "item_tax_total",
  "sales_channel_id",
  "original_item_total",
  "original_item_subtotal",
  "original_item_tax_total",
  "shipping_total",
  "shipping_subtotal",
  "shipping_tax_total",
  "original_shipping_tax_total",
  "original_shipping_subtotal",
  "original_shipping_total",
  "raw_total",
  "raw_subtotal",
  "raw_tax_total",
  "raw_discount_total",
  "raw_discount_tax_total",
  "raw_original_total",
  "raw_original_tax_total",
  "raw_item_total",
  "raw_item_subtotal",
  "raw_item_tax_total",
  "raw_sales_channel_id",
  "raw_original_item_total",
  "raw_original_item_subtotal",
  "raw_original_item_tax_total",
  "raw_shipping_total",
  "raw_shipping_subtotal",
  "raw_shipping_tax_total",
  "raw_original_shipping_tax_total",
  "raw_original_shipping_subtotal",
  "raw_original_shipping_total",
  "items.*",
  "items.tax_lines.*",
  "items.adjustments.*",
  "customer.*",
  "shipping_methods.*",
  "shipping_methods.tax_lines.*",
  "shipping_methods.adjustments.*",
  "shipping_address.*",
  "billing_address.*",
  "region.*",
  "credit_lines.*",
  "payment_collection.*",
  "payment_collection.payment_sessions.*",
  "promotions.id",
  "items.variant.id",
  "items.variant.product.id",
  "items.variant.product.is_giftcard",
  "items.variant.product.shipping_profile.id",
  "items.variant.manage_inventory",
  "items.variant.allow_backorder",
  "items.variant.inventory_items.inventory_item_id",
  "items.variant.inventory_items.required_quantity",
  "items.variant.inventory_items.inventory.requires_shipping",
  "items.variant.inventory_items.inventory.location_levels.stocked_quantity",
  "items.variant.inventory_items.inventory.location_levels.reserved_quantity",
  "items.variant.inventory_items.inventory.location_levels.raw_stocked_quantity",
  "items.variant.inventory_items.inventory.location_levels.raw_reserved_quantity",
  "items.variant.inventory_items.inventory.location_levels.location_id",
  "items.variant.inventory_items.inventory.location_levels.stock_locations.id",
  "items.variant.inventory_items.inventory.location_levels.stock_locations.name",
  "items.variant.inventory_items.inventory.location_levels.stock_locations.sales_channels.id",
  "items.variant.inventory_items.inventory.location_levels.stock_locations.sales_channels.name",
];

type WorkflowInput = {
  item_id: string;
  cart_id: string;
};

export const removeFromCartWithModifierWorkflow = createWorkflow(
  "remove-from-cart-with-modifier-workflow",
  (input: WorkflowInput) => {
    const cart = useRemoteQueryStep({
      entry_point: "cart",
      fields: cartFields,
      variables: {
        filters: {
          id: input.cart_id,
        },
      },
      list: false,
    });

    const itemIdsToDelete = transform({ input, cart }, ({ cart, input }) => {
      const itemsToDelete = new Set<string>();

      // Helper function to recursively find all children of a given item
      const findAllChildren = (parentId: string) => {
        cart.items.forEach((item) => {
          if (
            item.metadata?.parent_line_item_id === parentId &&
            !itemsToDelete.has(item.id)
          ) {
            itemsToDelete.add(item.id);
            // Recursively find children of this child
            findAllChildren(item.id);
          }
        });
      };

      // Add the initial item to delete
      itemsToDelete.add(input.item_id);

      // Find all nested children recursively
      findAllChildren(input.item_id);

      return Array.from(itemsToDelete);
    });

    deleteLineItemsWorkflow.runAsStep({
      input: {
        cart_id: input.cart_id,
        ids: itemIdsToDelete,
      },
    });

    return new WorkflowResponse(void 0);
  }
);
