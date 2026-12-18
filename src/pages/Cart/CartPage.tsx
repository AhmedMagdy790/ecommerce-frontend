// src/pages/Cart/CartPage.tsx
import { useTranslation } from "react-i18next";
import { ShoppingBag, Trash2, Loader2 } from "lucide-react";
import { useLang } from "@/shared/context/LanguageContext";

import CartList from "@/features/cart/components/CartList";
import CartSummary from "@/features/cart/components/CartSummary";
import { useCartCalculations } from "@/hooks/useCartCalculations";
import { useCart } from "../../features/cart/hooks/useCart";
import { Container } from "@/shared/components/layout/Container";
import { useAuth } from "@/hooks/useAuth";
import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { useCheckoutSelection } from "@/features/checkout/hooks/useCheckoutSelection";
import useGuestCartSync from "@/features/cart/hooks/useGuestCartSync";

export default function CartPage() {
  const { t } = useTranslation("cart");
  const { isRTL } = useLang();
  const { loading: lodingAuth } = useAuth();

  const {
    retry: handleRetrySync,
    isSyncing,
    syncError,
    hasGuestCart,
  } = useGuestCartSync();


  const {
    selectedItems,
    toggleAll,
    clearSelection,
    removeItem
  } = useCheckoutSelection();

  const {
    cartItems,
    isLoading,
    updateQuantity,
    removeFromCart,
    clearCart,
    isAdding,
    isUpdating,
    isRemoving,
    isClearing,
  } = useCart();

  const selectedIds = new Set(selectedItems);

  const allSelected =
    cartItems.length > 0 &&
    cartItems.every((item) =>
      selectedIds.has(Number(item.product_variant_id))
    );

  const selectedCartItems = cartItems.filter((item) =>
    selectedIds.has(Number(item.product_variant_id))
  );

  const {
    subtotal,
    shipping,
    tax,
    total,
    discount,
  } = useCartCalculations(selectedCartItems);

  const handleToggleAll = () => {
    if (allSelected) {
      clearSelection();
    } else {
      toggleAll(
        cartItems.map((item) => item.product_variant_id)
      );
    }
  };

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const isCartSyncing = isSyncing;

  const fontFamilyStyle = {
    fontFamily: isRTL ? "var(--font-arabic)" : "var(--font-sans)",
  };

  const handleIncrease = async (cartItemId: number | string) => {
    const item = cartItems.find(
      (item) => Number(item.product_variant_id) === Number(cartItemId)
    );

    if (!item) return;

    await updateQuantity({
      id: item.product_variant_id,
      quantity: item.quantity + 1,
    });
  };

  const handleDecrease = async (cartItemId: number | string) => {
    const item = cartItems.find(
      (item) => Number(item.product_variant_id) === Number(cartItemId)
    );

    if (!item) return;

    if (item.quantity <= 1) {
      await removeFromCart(item.product_variant_id);
      removeItem(item.product_variant_id);
      return;
    }

    await updateQuantity({
      id: item.product_variant_id,
      quantity: item.quantity - 1,
    });
  };

  const handleRemove = async (productVariantId: number | string) => {
    await removeFromCart(productVariantId);
    removeItem(productVariantId);
  };

  const handleClearCart = async () => {
    await clearCart();
    clearSelection();
  };

  if (
    isLoading ||
    isCartSyncing ||
    (lodingAuth && cartItems.length === 0)
  ) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-background">
        <Loader2
          className="animate-spin text-primary"
          size={48}
          strokeWidth={2}
        />
      </div>
    );
  }

  return (
    <main
      dir={isRTL ? "rtl" : "ltr"}
      className="w-full min-h-[85vh] bg-background text-text-primary py-12 transition-colors duration-[var(--duration-normal)]"
    >
      <Container size="2xl">

        {/* Modern Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border mb-10 pb-6 gap-4">
          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-2">
              <span className="inline-flex items-center justify-center h-8 w-8 rounded-card bg-surface-secondary border border-border text-primary">
                <ShoppingBag size={18} strokeWidth={2.2} />
              </span>
              <span
                className="text-xs font-semibold text-primary uppercase tracking-wider"
                style={fontFamilyStyle}
              >
                {t("badge", { defaultValue: "Your Shopping Session" })}
              </span>
            </div>

            <h1
              className="text-3xl sm:text-4xl font-bold tracking-tight text-text-primary"
              style={fontFamilyStyle}
            >
              {t("title", { defaultValue: "Shopping Cart" })}
            </h1>

            <p
              className="text-sm text-text-secondary font-medium"
              style={fontFamilyStyle}
            >
              {t("itemsCount", {
                count: cartItems.length,
                defaultValue: `You have ${cartItems.length} items in your bag.`,
              })}
            </p>
          </div>

          {/* Sync Retry Banner */}
          {isAuthenticated && hasGuestCart && !isCartSyncing && (
            <div className="mb-6 flex flex-col gap-3 rounded-panel border border-border bg-surface-secondary p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-text-primary" style={fontFamilyStyle}>
                  {t("sync.failedTitle", {
                    defaultValue: "Cart synchronization failed",
                  })}
                </p>

                <p className="mt-1 text-sm text-text-secondary" style={fontFamilyStyle}>
                  {syncError || t("sync.failedDescription", {
                    defaultValue: "Your cart is saved. Please try syncing again.",
                  })}
                </p>
              </div>

              <button
                type="button"
                onClick={handleRetrySync}
                disabled={isSyncing}
                style={fontFamilyStyle}
                className="inline-flex h-10 items-center justify-center rounded-card bg-primary px-5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t("sync.retry", { defaultValue: "Retry" })}
              </button>
            </div>
          )}

          {/* Header Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleClearCart}
              disabled={isClearing || isLoading}
              className="inline-flex items-center h-10 px-4 rounded-card bg-surface-secondary border border-border text-red-600 dark:text-red-400 text-sm font-bold gap-2 transition-all duration-200 hover:opacity-80 active:scale-95 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 shadow-xs"
              style={fontFamilyStyle}
            >
              {isClearing ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} strokeWidth={2} />}
              <span>{t("clearCart", { defaultValue: "Clear Cart" })}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Responsive Layout Grid */}
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">
          {/* Cart Items List */}
          <section className="w-full relative">
            {(isAdding || isUpdating || isRemoving || isClearing) && (
              <div className="absolute inset-0 bg-black/5 dark:bg-white/5 z-10 rounded-panel transition-all backdrop-blur-[1px]" />
            )}

            <div className="mb-4 flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-text-primary">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={handleToggleAll}
                  className="size-4 accent-primary"
                />

                {isRTL ? "تحديد كل المنتجات" : "Select all items"}
              </label>

              <span className="text-sm text-text-secondary">
                {isRTL
                  ? `${selectedItems.length} منتجات محددة`
                  : `${selectedItems.length} selected`}
              </span>
            </div>

            <CartList
              items={cartItems}
              onIncrease={handleIncrease}
              onDecrease={handleDecrease}
              onRemove={handleRemove}
            />
          </section>

          {/* Financial Summary Sidebar */}
          <aside className="w-full sticky top-[calc(var(--topbar-height,40px)+var(--navbar-height,70px)+var(--spacing-6))]">
            <CartSummary
              subtotal={subtotal}
              shipping={shipping}
              tax={tax}
              discount={discount}
              total={total}
              currency="EGP"
              loading={isLoading || isAdding || isUpdating || isRemoving}
            />
          </aside>
        </div>

      </Container>
    </main>
  );
}