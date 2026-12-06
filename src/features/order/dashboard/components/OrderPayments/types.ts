export interface PaymentAttempt {
  id: number | string;
  provider_payment_id?: string | null;
  can_resume?: boolean;
  gateway: string;
  gateway_slug?: string | null;
  amount: number | string;
  currency: string;
  status: string;
  failure_reason?: string | null;
  created_at: string;
  payment_gateway_id?: number | null;
}

export interface PaymentGateway {
  id: number;
  name: string;
  slug: string;
  type: string;
  logo: string | null;
  icon_name?: string | null;
  extra_fees: number;
  description?: string | null;
}

export interface PaymentGatewaySelectorProps {
  gateways: PaymentGateway[];
  selectedGatewayId: number | null;
  onSelect: (gatewayId: number) => void;
  disabled?: boolean;
}
