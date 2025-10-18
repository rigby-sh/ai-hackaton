import { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
import { createProductsWorkflow } from "@medusajs/medusa/core-flows";

// npx medusa exec src/scripts/seed-menu.ts
export default async function seedDemoData({ container }: ExecArgs) {
  const productModule = container.resolve(Modules.PRODUCT);
  const pgConnection = container.resolve(
    ContainerRegistrationKeys.PG_CONNECTION
  );

  await pgConnection.raw("DELETE FROM product");
  await pgConnection.raw("DELETE FROM product_category");
  await pgConnection.raw("DELETE FROM product_sales_channel");

  const [burgersCategory, friesCategory, drinksCategory] =
    await productModule.createProductCategories([
      {
        name: "Burgers",
        is_active: true,
      },
      {
        name: "Fries",
        is_active: true,
      },
      {
        name: "Drinks",
        is_active: true,
      },
    ]);

  const salesChannels = [{ id: "sc_01K7VD0AQ5NBWRVNX7HPAKDT30" }];

  await createProductsWorkflow(container).run({
    input: {
      products: [
        {
          sales_channels: salesChannels,
          title: "Classic Burger",
          category_ids: [burgersCategory.id],
          status: "published",
          options: [{ title: "Size", values: ["Single", "Double", "Triple"] }],
          thumbnail:
            "https://images.unsplash.com/photo-1654878910519-b6117fbd5a41?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2284",
          metadata: {
            is_modifier_group: false,
          },
          variants: [
            {
              title: "Single",
              options: { Size: "Single" },
              prices: [{ amount: 15, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [
                  "mg_remove_ingredient",
                  "mg_burger_addons",
                  "mg_sauces",
                  "mg_meal_upgrade",
                ],
              },
            },
            {
              title: "Double",
              options: { Size: "Double" },
              prices: [{ amount: 19, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [
                  "mg_remove_ingredient",
                  "mg_burger_addons",
                  "mg_sauces",
                  "mg_meal_upgrade",
                ],
              },
            },
            {
              title: "Triple",
              options: { Size: "Triple" },
              prices: [{ amount: 22, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [
                  "mg_remove_ingredient",
                  "mg_burger_addons",
                  "mg_sauces",
                  "mg_meal_upgrade",
                ],
              },
            },
          ],
        },
        {
          sales_channels: salesChannels,
          title: "Cheese Burger",
          category_ids: [burgersCategory.id],
          status: "published",
          options: [{ title: "Size", values: ["Single", "Double", "Triple"] }],
          thumbnail:
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1899",
          metadata: {
            is_modifier_group: false,
          },
          variants: [
            {
              title: "Single",
              prices: [{ amount: 16, currency_code: "usd" }],
              options: { Size: "Single" },
              manage_inventory: false,
              metadata: {
                modifier_groups: [
                  "mg_remove_ingredient",
                  "mg_burger_addons",
                  "mg_sauces",
                  "mg_meal_upgrade",
                ],
              },
            },
            {
              title: "Double",
              prices: [{ amount: 20, currency_code: "usd" }],
              options: { Size: "Double" },
              manage_inventory: false,
              metadata: {
                modifier_groups: [
                  "mg_remove_ingredient",
                  "mg_burger_addons",
                  "mg_sauces",
                  "mg_meal_upgrade",
                ],
              },
            },
            {
              title: "Triple",
              prices: [{ amount: 23, currency_code: "usd" }],
              options: { Size: "Triple" },
              manage_inventory: false,
              metadata: {
                modifier_groups: [
                  "mg_remove_ingredient",
                  "mg_burger_addons",
                  "mg_sauces",
                  "mg_meal_upgrade",
                ],
              },
            },
          ],
        },
        {
          sales_channels: salesChannels,
          title: "Veggie Burger",
          category_ids: [burgersCategory.id],
          status: "published",
          options: [{ title: "Size", values: ["Single", "Double", "Triple"] }],
          metadata: {
            is_modifier_group: false,
          },
          thumbnail:
            "https://images.unsplash.com/photo-1585238341267-1cfec2046a55?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1748",
          variants: [
            {
              title: "Single",
              prices: [{ amount: 16, currency_code: "usd" }],
              options: { Size: "Single" },
              manage_inventory: false,
              metadata: {
                modifier_groups: [
                  "mg_remove_ingredient",
                  "mg_burger_addons",
                  "mg_sauces",
                  "mg_meal_upgrade",
                ],
              },
            },
            {
              title: "Double",
              prices: [{ amount: 20, currency_code: "usd" }],
              options: { Size: "Double" },
              manage_inventory: false,
              metadata: {
                modifier_groups: [
                  "mg_remove_ingredient",
                  "mg_burger_addons",
                  "mg_sauces",
                  "mg_meal_upgrade",
                ],
              },
            },
            {
              title: "Triple",
              prices: [{ amount: 23, currency_code: "usd" }],
              options: { Size: "Triple" },
              manage_inventory: false,
              metadata: {
                modifier_groups: [
                  "mg_remove_ingredient",
                  "mg_burger_addons",
                  "mg_sauces",
                  "mg_meal_upgrade",
                ],
              },
            },
          ],
        },
        {
          sales_channels: salesChannels,
          title: "Fries",
          category_ids: [friesCategory.id],
          status: "published",
          options: [{ title: "Size", values: ["Small", "Medium", "Large"] }],
          metadata: {
            is_modifier_group: false,
          },
          thumbnail:
            "https://images.unsplash.com/photo-1518013431117-eb1465fa5752?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2340",
          variants: [
            {
              title: "Small",
              prices: [{ amount: 7, currency_code: "usd" }],
              options: { Size: "Small" },
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_sauces"],
              },
            },
            {
              title: "Medium",
              prices: [{ amount: 9, currency_code: "usd" }],
              options: { Size: "Medium" },
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_sauces"],
              },
            },
            {
              title: "Large",
              prices: [{ amount: 10.5, currency_code: "usd" }],
              options: { Size: "Large" },
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_sauces"],
              },
            },
          ],
        },
        {
          sales_channels: salesChannels,
          title: "Drink",
          category_ids: [drinksCategory.id],
          status: "published",
          options: [{ title: "Size", values: ["Small", "Medium", "Large"] }],
          thumbnail:
            "https://images.unsplash.com/photo-1563774329-13e1dcf020e5?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1335",
          metadata: {
            is_modifier_group: false,
          },
          variants: [
            {
              title: "Small",
              prices: [{ amount: 6, currency_code: "usd" }],
              options: { Size: "Small" },
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_ice_level"],
              },
            },
            {
              title: "Medium",
              prices: [{ amount: 8, currency_code: "usd" }],
              options: { Size: "Medium" },
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_ice_level"],
              },
            },
            {
              title: "Large",
              prices: [{ amount: 9.5, currency_code: "usd" }],
              options: { Size: "Large" },
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_ice_level"],
              },
            },
          ],
        },
      ],
    },
  });

  await createProductsWorkflow(container).run({
    input: {
      products: [
        {
          id: "mg_remove_ingredient",
          sales_channels: salesChannels,
          title: "Remove Ingredient",
          status: "published",
          options: [{ title: "Option", values: ["default"] }],
          metadata: {
            is_modifier_group: true,
            is_required: false,
            is_multiple: true, // Can select multiple ingredients to remove
          },
          variants: [
            {
              title: "Remove Cucumber",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_choose_replacement"],
              },
            },
            {
              title: "Remove Carrot",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_choose_replacement"],
              },
            },
            {
              title: "Remove Cheese",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_choose_replacement"],
              },
            },
          ],
        },
        {
          id: "mg_choose_replacement",
          sales_channels: salesChannels,
          title: "Choose Replacement",
          status: "published",
          options: [{ title: "Option", values: ["default"] }],
          metadata: {
            is_modifier_group: true,
            is_required: true,
            is_multiple: false, // Only one replacement can be selected (radio)
          },
          variants: [
            {
              title: "Cucumber",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
            {
              title: "Carrot",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
            {
              title: "Cheese",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
          ],
        },
        {
          id: "mg_burger_addons",
          sales_channels: salesChannels,
          title: "Add-ons",
          status: "published",
          options: [{ title: "Option", values: ["default"] }],
          metadata: {
            is_modifier_group: true,
            is_required: false,
            is_multiple: true, // Can add multiple add-ons
          },
          variants: [
            {
              title: "Bacon",
              options: { Option: "default" },
              prices: [{ amount: 3, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
            {
              title: "Extra Cheese",
              options: { Option: "default" },
              prices: [{ amount: 2, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
            {
              title: "Jalapeños",
              options: { Option: "default" },
              prices: [{ amount: 1.5, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
            {
              title: "Extra Patty",
              options: { Option: "default" },
              prices: [{ amount: 6, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
          ],
        },
        {
          id: "mg_sauces",
          sales_channels: salesChannels,
          title: "Sauces",
          status: "published",
          options: [{ title: "Option", values: ["default"] }],
          metadata: {
            is_modifier_group: true,
            is_required: false,
            is_multiple: true, // Can select multiple sauces
          },
          variants: [
            {
              title: "Ketchup",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
            {
              title: "Mayo",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
            {
              title: "BBQ",
              options: { Option: "default" },
              prices: [{ amount: 1, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
          ],
        },
        {
          id: "mg_meal_upgrade",
          sales_channels: salesChannels,
          title: "Make it a Meal",
          status: "published",
          options: [{ title: "Option", values: ["default"] }],
          metadata: {
            is_modifier_group: true,
            is_required: false,
            is_multiple: false, // Can only select one meal upgrade option
          },
          variants: [
            {
              title: "Regular Meal",
              options: { Option: "default" },
              prices: [{ amount: 9, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_fries_size", "mg_drink_size"],
              },
            },
            {
              title: "Large Meal",
              options: { Option: "default" },
              prices: [{ amount: 12, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_fries_size", "mg_drink_size"],
              },
            },
          ],
        },
        {
          id: "mg_fries_size",
          sales_channels: salesChannels,
          title: "Fries Size",
          status: "published",
          options: [{ title: "Option", values: ["default"] }],
          metadata: {
            is_modifier_group: true,
            is_required: true,
            is_multiple: false, // Only one fries size can be selected
          },
          variants: [
            {
              title: "Small",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
            {
              title: "Medium",
              options: { Option: "default" },
              prices: [{ amount: 2, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
            {
              title: "Large",
              options: { Option: "default" },
              prices: [{ amount: 3.5, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
          ],
        },
        {
          id: "mg_drink_size",
          sales_channels: salesChannels,
          title: "Drink Size",
          status: "published",
          options: [{ title: "Option", values: ["default"] }],
          metadata: {
            is_modifier_group: true,
            is_required: true,
            is_multiple: false, // Only one drink size can be selected
          },
          variants: [
            {
              title: "Small",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_ice_level"],
              },
            },
            {
              title: "Medium",
              options: { Option: "default" },
              prices: [{ amount: 2, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_ice_level"],
              },
            },
            {
              title: "Large",
              options: { Option: "default" },
              prices: [{ amount: 3.5, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: ["mg_ice_level"],
              },
            },
          ],
        },
        {
          id: "mg_ice_level",
          sales_channels: salesChannels,
          title: "Ice Level",
          status: "published",
          options: [{ title: "Option", values: ["default"] }],
          metadata: {
            is_modifier_group: true,
            is_required: false,
            is_multiple: false, // Only one ice level can be selected
          },
          variants: [
            {
              title: "No Ice",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
            {
              title: "Less Ice",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
            {
              title: "Normal",
              options: { Option: "default" },
              prices: [{ amount: 0, currency_code: "usd" }],
              manage_inventory: false,
              metadata: {
                modifier_groups: [],
              },
            },
          ],
        },
      ],
    },
  });
}
