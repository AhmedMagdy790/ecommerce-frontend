import type { CartItemData } from "@/features/cart/model/types/cart.types";
import CartItem from "./CartItem";
import { useLang } from "@/shared/context/LanguageContext";
import { useCheckoutSelection } from "@/features/checkout/hooks/useCheckoutSelection";

interface CartListProps {
  items: CartItemData[];
  onIncrease?: (id: number | string) => void;
  onDecrease?: (id: number | string) => void;
  onRemove?: (id: number | string) => void;
}

export default function CartList({
  items,
  onIncrease,
  onDecrease,
  onRemove,
}: CartListProps) {
  const { isRTL } = useLang();
  const { isSelected, toggleItem } = useCheckoutSelection();

  const validItems = items?.filter(Boolean) ?? [];

  if (validItems.length === 0) return null;

  return (
    <ul
      dir={isRTL ? "rtl" : "ltr"}
      role="list"
      className="flex flex-col gap-4 list-none m-0 p-0 w-full"
    >
      {validItems.map((item) => (
        <li key={item.product_variant_id} className="w-full">
          <CartItem
            item={item}
            isSelected={isSelected(item.product_variant_id)}
            onToggleSelection={() =>
              toggleItem(item.product_variant_id)
            }
            onIncrease={onIncrease}
            onDecrease={onDecrease}
            onRemove={onRemove}
          />
        </li>
      ))}
    </ul>
  );
}