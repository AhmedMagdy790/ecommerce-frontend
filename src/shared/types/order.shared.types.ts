import type { TranslatedText } from "@/shared/types/types";
import type { City } from "@/features/city/model/types/city.types";
import type { ShippingCourier } from "@/features/shipping/model/types/shipping.types";
import type { User } from "@/features/users/model/types/user.types";

export type OrderPaymentStatus =
  | "paid"
  | "unpaid"
  | "failed"
  | "refunded";

export type CustomerType = "guest" | "registered" | "retail";

export type OrderAmounts = {
  sub_total: number;
  shipping_cost: number;
  discount_amount: number;
  total_amount: number;
  currency: string;
  is_shipping_free?: boolean;
};

export type OrderCustomer = {
  name: string | null;
  phone_primary: string;
  phone_secondary: string | null;
  email: string | null;
  type: CustomerType;
};

export type OrderShipping<TText = TranslatedText | string> = {
  courier_id: number | null;
  address: string | null;
  tracking_number: string | null;
  courier?: ShippingCourier<TText> | null;
};

export type OrderRelations<TText = TranslatedText | string> = {
  user?: User | null;
  city?: City<TText> | null;
};