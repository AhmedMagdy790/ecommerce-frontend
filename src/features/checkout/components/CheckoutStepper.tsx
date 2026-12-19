import { useTranslation } from "react-i18next";
import { Check, LoaderCircle } from "lucide-react";
import { useLang } from "@/shared/context/LanguageContext";

interface CheckoutStepperProps {
  currentStep: number;
  onStepClick: (step: number) => void;
  loading?: boolean;
}

export default function CheckoutStepper({
  currentStep,
  onStepClick,
  loading = false,
}: CheckoutStepperProps) {
  const { t } = useTranslation("checkout");
  const { isRTL, lang } = useLang();

  const steps = [
    { number: 1, title: t("stepper.contact", { defaultValue: lang === "ar" ? "الاتصال" : "Contact" }) },
    { number: 2, title: t("stepper.address", { defaultValue: lang === "ar" ? "العنوان" : "Address" }) },
    { number: 3, title: t("stepper.shipping", { defaultValue: lang === "ar" ? "الشحن" : "Shipping" }) },
    { number: 4, title: t("stepper.payment", { defaultValue: lang === "ar" ? "الدفع" : "Payment" }) },
    { number: 5, title: t("stepper.review", { defaultValue: lang === "ar" ? "المراجعة" : "Review" }) },
  ];

  return (
    <nav
      dir={isRTL ? "rtl" : "ltr"}
      aria-label="Checkout Progress"
      aria-busy={loading}
      className="px-4 py-6"
    >
      <ol className="mx-auto flex w-full max-w-3xl items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.number;
          const isCurrent = currentStep === step.number;
          const isClickable = step.number < currentStep && !loading;

          return (
            <li
              key={step.number}
              className="flex flex-1 items-center last:flex-none"
            >
              <div className="group relative flex flex-col items-center">
                <button
                  type="button"
                  disabled={!isClickable}
                  aria-current={isCurrent ? "step" : undefined}
                  onClick={() => onStepClick(step.number)}
                  className={`
                    flex size-10 items-center justify-center rounded-full
                    text-sm font-bold transition-all duration-200
                    ${
                      isCompleted
                        ? "bg-primary text-text-inverse shadow-sm"
                        : isCurrent
                          ? "scale-110 border-2 border-primary bg-surface text-primary shadow-md"
                          : "border border-border bg-surface-secondary text-text-muted"
                    }
                    ${isClickable ? "cursor-pointer hover:opacity-90" : "cursor-not-allowed"}
                    ${loading && isCurrent ? "ring-4 ring-primary/15" : ""}
                  `}
                >
                  {isCompleted ? (
                    <Check size={18} strokeWidth={2.5} />
                  ) : loading && isCurrent ? (
                    <LoaderCircle size={19} className="animate-spin" />
                  ) : (
                    step.number
                  )}
                </button>

                <span
                  className={`
                    absolute top-12 whitespace-nowrap text-xs
                    transition-colors
                    ${
                      isCurrent
                        ? "font-bold text-primary"
                        : isCompleted
                          ? "font-semibold text-text-primary"
                          : "font-medium text-text-secondary"
                    }
                  `}
                  style={{
                    fontFamily:
                      lang === "ar"
                        ? "var(--font-arabic)"
                        : "var(--font-sans)",
                  }}
                >
                  {step.title}
                </span>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={`
                    mx-3 h-0.5 flex-1 transition-colors duration-200
                    ${
                      currentStep > step.number
                        ? "bg-primary"
                        : "bg-border"
                    }
                  `}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}