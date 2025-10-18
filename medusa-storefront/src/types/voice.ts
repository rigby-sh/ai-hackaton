export type VoiceStatus = 'idle' | 'connecting' | 'listening' | 'processing' | 'speaking' | 'error';

export interface Message {
  userText?: string;
  assistantText?: string;
  timestamp: number;
  id: string;
}

export interface CustomizationRequest {
  product: Product;
  variant: Variant;
  modifierGroups: ModifierGroup[];
  currentStep: number;
  totalSteps: number;
}

export interface Product {
  id: string;
  title: string;
  description?: string;
  thumbnail?: string;
  category_id?: string;
  metadata?: {
    is_modifier_group?: boolean;
  };
}

export interface Variant {
  id: string;
  title: string;
  prices: Array<{
    amount: number;
    currency_code: string;
  }>;
  options?: Record<string, string>;
  metadata?: {
    modifier_groups?: string[];
  };
}

export interface ModifierGroup {
  id: string;
  title: string;
  is_required: boolean;
  variants: ModifierVariant[];
}

export interface ModifierVariant {
  id: string;
  title: string;
  price: number;
  currency_code: string;
  nested_modifier_groups?: string[];
}
