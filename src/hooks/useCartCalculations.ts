import type { CartItemData } from "@/features/cart/model/types/cart.types";
import { roundCurrency } from "@/shared/utils/currency";

export function useCartCalculations(
  items: CartItemData[] = [],
  discountAmount: number = 0,
  shippingCost: number = 0,
  taxRate: number = 0,
  paymentFee: number = 0,
  codFee: number = 0
) {
  const rawSubtotal = items.reduce((acc, item) => {
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.variant?.price);

    if (
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0
    ) {
      return acc;
    }

    const itemTotal =
      "item_total" in item && item.item_total != null
        ? Number(item.item_total)
        : unitPrice * quantity;

    return acc + (
      Number.isFinite(itemTotal) && itemTotal >= 0
        ? itemTotal
        : 0
    );
  }, 0);

  const subtotal = roundCurrency(rawSubtotal);

  const shipping =
    subtotal === 0 ? 0 : Math.max(0, Number(shippingCost) || 0);

  const payment =
    subtotal === 0 ? 0 : Math.max(0, Number(paymentFee) || 0);

  const cod =
    subtotal === 0 ? 0 : Math.max(0, Number(codFee) || 0);

  const discount = Math.min(
    subtotal,
    Math.max(0, Number(discountAmount) || 0)
  );

  const tax = roundCurrency(
    subtotal * (Math.max(0, Number(taxRate) || 0) / 100)
  );

  const rawTotal = subtotal + shipping + payment + cod + tax - discount;
  const total = roundCurrency(Math.max(0, rawTotal));

  return {
    subtotal,
    shipping: roundCurrency(shipping),
    paymentFee: roundCurrency(payment),
    codFee: roundCurrency(cod),
    tax,
    discount: roundCurrency(discount),
    total,
  };
}