// src/features/payment/dashboard/mappers/mapPaymentGatewayForm.ts

import type { TranslatedText } from "@/shared/types/types";
import { paymentGatewayDefaultValues } from "../../constants/paymentGatewayFormDefault";
import type { PaymentGatewayFormData } from "../../model/schema/paymentGatewaySchema";
import type {
  PaymentGateway,
  PaymentGatewayCredentials,
} from "../../model/types/payment.types";

function normalizeInstructions(
  instructions: unknown,
  fallback: Record<string, string> = {},
): Record<string, string> {
  if (!instructions || typeof instructions !== "object") {
    return { ...fallback };
  }

  const entries = Object.entries(instructions as Record<string, unknown>)
    .filter(([key, value]) => key !== "length" && typeof value === "string")
    .map(([key, value]) => [key, (value as string).trim()] as const)
    .filter(([, value]) => value.length > 0);

  if (entries.length === 0) {
    return { ...fallback };
  }

  return {
    ...fallback,
    ...Object.fromEntries(entries),
  };
}

function normalizeCredentials(
  credentials: PaymentGatewayCredentials<TranslatedText> | null | undefined,
): PaymentGatewayFormData["credentials"] {
  const defaultCredentials = paymentGatewayDefaultValues.credentials ?? {};
  const rawCredentials = (credentials ?? {}) as Record<string, unknown>;

  const {
    has_public_key: _hasPublicKey,
    has_secret_key: _hasSecretKey,
    instructions,
    ...restCredentials
  } = rawCredentials;

  return {
    ...defaultCredentials,
    ...restCredentials,
    instructions: normalizeInstructions(
      instructions,
      (defaultCredentials.instructions as Record<string, string> | undefined) ?? {},
    ),
  } as PaymentGatewayFormData["credentials"];
}

export function mapPaymentGatewayToForm(
  gateway?: PaymentGateway<TranslatedText> | null,
): PaymentGatewayFormData {
  if (!gateway) {
    return paymentGatewayDefaultValues;
  }

  return {
    ...paymentGatewayDefaultValues,
    name: gateway.name ?? paymentGatewayDefaultValues.name,
    description: gateway.description ?? paymentGatewayDefaultValues.description,
    slug: gateway.slug ?? paymentGatewayDefaultValues.slug,
    type: gateway.type ?? paymentGatewayDefaultValues.type,
    credentials: normalizeCredentials(gateway.credentials),
    extra_fees: gateway.extra_fees ?? paymentGatewayDefaultValues.extra_fees,
    is_active: gateway.is_active ?? paymentGatewayDefaultValues.is_active,
    is_test_mode: gateway.is_test_mode ?? paymentGatewayDefaultValues.is_test_mode,
    icon_name: gateway.icon_name ?? paymentGatewayDefaultValues.icon_name,
    logo: gateway.logo ?? paymentGatewayDefaultValues.logo,

    supported_currencies:
      gateway.supported_currencies ?? paymentGatewayDefaultValues.supported_currencies,
    min_amount: gateway.min_amount ?? paymentGatewayDefaultValues.min_amount,
    max_amount: gateway.max_amount ?? paymentGatewayDefaultValues.max_amount,
    allows_digital: gateway.allows_digital ?? paymentGatewayDefaultValues.allows_digital,
    allows_physical:
      gateway.allows_physical ?? paymentGatewayDefaultValues.allows_physical,
    country_ids: gateway.country_ids ?? paymentGatewayDefaultValues.country_ids,
  };
}