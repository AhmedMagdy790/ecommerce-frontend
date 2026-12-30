// src/features/order/components/OrderTransferDetailsCard.tsx
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Copy, MessageCircle } from "lucide-react";
import { useLang } from "@/shared/context/LanguageContext";
import type { OrderPayment } from "@/features/order/model/types/order.payment.types";
import { getWhatsAppUrl } from "@/shared/utils/helper-whats";

interface OrderTransferDetailsCardProps {
  payment: OrderPayment;
  orderNumber?: string;
  amountLabel?: string;
}

function isNumericValue(value: string | null | undefined): value is string {
  if (!value) return false;
  const normalized = value.replace(/[\s-]/g, "");
  return /^\+?\d+$/.test(normalized);
}

function isCopyableText(value: string | null | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function OrderTransferDetailsCard({
  payment,
  orderNumber,
  amountLabel,
}: OrderTransferDetailsCardProps) {
  const { t } = useTranslation("order");
  const { isRTL } = useLang();

  const details = payment.transfer_details;
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  if (payment.type !== "transfer" || !details) return null;

  const handleCopy = async (
    key: string,
    rawValue: string,
    mode: "numeric" | "text" = "numeric",
  ) => {
    const valueToCopy =
      mode === "numeric" ? rawValue.replace(/[\s-]/g, "") : rawValue.trim();

    if (mode === "numeric" ? !isNumericValue(valueToCopy) : !isCopyableText(valueToCopy)) {
      return;
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(valueToCopy);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = valueToCopy;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      setCopiedKey(key);
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => {
        setCopiedKey(null);
      }, 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  const renderCopyButton = (
    key: string,
    value: string | null | undefined,
    label: string,
    mode: "numeric" | "text" = "numeric",
  ) => {
    const isValid =
      mode === "numeric" ? isNumericValue(value) : isCopyableText(value);
    if (!isValid || !value) return null;

    const safeValue: string = value;
    const isCopied = copiedKey === key;

    return (
      <button
        type="button"
        onClick={() => void handleCopy(key, safeValue, mode)}
        aria-label={
          isCopied
            ? t("transfer.copiedField", {
                field: label,
                defaultValue: `Copied ${label}`,
              })
            : t("transfer.copyField", {
                field: label,
                defaultValue: `Copy ${label}`,
              })
        }
        className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 text-[11px] font-medium text-text-secondary transition hover:border-primary/40 hover:text-primary"
      >
        {isCopied ? (
          <>
            <Check
              size={13}
              className="text-emerald-600 dark:text-emerald-400"
            />
            <span>{t("copied", "Copied")}</span>
          </>
        ) : (
          <>
            <Copy size={13} />
            <span>{t("copy", "Copy")}</span>
          </>
        )}
      </button>
    );
  };

  const whatsappMessage = [
    orderNumber ? `Order #${orderNumber}` : null,
    payment.gateway_name ? `Gateway: ${payment.gateway_name}` : null,
    details.wallet_number ? `Wallet: ${details.wallet_number}` : null,
    amountLabel ? `Amount: ${amountLabel}` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  // يعتمد على دعم (phone, message?) في getWhatsAppUrl؛ إن كان يقبل وسيطًا واحدًا فقط فاحذف whatsappMessage
  const whatsappUrl = details.whatsapp_number
    ? getWhatsAppUrl(details.whatsapp_number, whatsappMessage || undefined)
    : null;

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="mt-6 space-y-3 rounded-card border border-amber-500/30 bg-amber-500/5 p-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
        <span className="text-sm font-bold text-text-primary">
          {t("transfer.title", "Manual Transfer Details")}
        </span>
        {payment.gateway_name && (
          <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
            {payment.gateway_name}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 sm:text-sm">
        {details.wallet_number && (
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="block text-text-secondary">
                {t("transfer.walletNumber", "Wallet Number")}
              </span>
              <span className="font-mono font-bold text-text-primary">
                {details.wallet_number}
              </span>
            </div>
            {renderCopyButton(
              "wallet",
              details.wallet_number,
              t("transfer.walletNumber", "Wallet Number"),
              "numeric",
            )}
          </div>
        )}

        {details.account_name && (
          <div>
            <span className="block text-text-secondary">
              {t("transfer.accountName", "Account Name")}
            </span>
            <span className="font-semibold text-text-primary">
              {details.account_name}
            </span>
          </div>
        )}

        {details.whatsapp_number && (
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="block text-text-secondary">
                {t("transfer.whatsappNumber", "WhatsApp")}
              </span>

              <span className="font-mono font-semibold text-text-primary">
                {details.whatsapp_number}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {renderCopyButton(
                "whatsapp",
                details.whatsapp_number,
                t("transfer.whatsappNumber", "WhatsApp"),
                "numeric",
              )}

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t("transfer.openWhatsApp", "Open WhatsApp")}
                  title={t("transfer.openWhatsApp", "Open WhatsApp")}
                  className="inline-flex size-8 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-400"
                >
                  <MessageCircle size={17} />
                </a>
              )}
            </div>
          </div>
        )}

        {details.ipa && (
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="block text-text-secondary">
                {t("transfer.ipa", "IPA")}
              </span>
              <span className="font-mono font-semibold text-text-primary">
                {details.ipa}
              </span>
            </div>
            {renderCopyButton(
              "ipa",
              details.ipa,
              t("transfer.ipa", "IPA"),
              "text",
            )}
          </div>
        )}
      </div>

      {details.instructions && (
        <p className="pt-1 text-xs leading-relaxed text-text-secondary sm:text-sm">
          {details.instructions}
        </p>
      )}

      <span className="sr-only" role="status" aria-live="polite">
        {copiedKey ? t("copied", "Copied") : ""}
      </span>
    </div>
  );
}