export interface Cart {
  id: string;
  items: CartItem[];
  subtotal: number;
  total: number;
  tax_total?: number;
  discount_total?: number;
  currency_code: string;
  completed_at?: string | null;
}

export interface CartItem {
  id: string;
  product_id: string;
  variant_id: string;
  title: string;
  variant_title: string;
  quantity: number;
  unit_price: number;
  total: number;
  thumbnail?: string;
  customizations?: Customization[];
}

export interface Customization {
  modifier_group_id: string;
  modifier_group_title: string;
  modifier_variant_id: string;
  modifier_variant_title: string;
  price: number;
  nested_customizations?: Customization[];
}
