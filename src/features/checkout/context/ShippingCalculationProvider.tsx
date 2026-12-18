import { useCallback, useRef, useState, type ReactNode } from "react";

import { ShippingCalculationContext } from "./ShippingCalculationContext";
import { shippingService } from "@/services/shippingService";

import type { ShippingCalculationRequest } from "@/shared/utils/shipping";

export function ShippingCalculationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [isCalculating, setIsCalculating] = useState(false);

  const requestId = useRef(0);
  const abortController = useRef<AbortController | null>(null);

  const cancelCalculation = useCallback(() => {
    requestId.current++;

    abortController.current?.abort();
    abortController.current = null;

    setIsCalculating(false);
  }, []);

  const calculateShipping = useCallback(
    async (params: ShippingCalculationRequest) => {
      abortController.current?.abort();

      const currentRequest = ++requestId.current;
      const controller = new AbortController();

      abortController.current = controller;
      setIsCalculating(true);

      try {
        const calculation = await shippingService.calculateShipping(
          params,
          { signal: controller.signal }
        );

        if (
          currentRequest !== requestId.current ||
          controller.signal.aborted
        ) {
          return null;
        }

        return calculation;
      } catch (error) {
        if (
          currentRequest === requestId.current &&
          !controller.signal.aborted
        ) {
          console.error("Calculate shipping error:", error);
        }

        return null;
      } finally {
        if (currentRequest === requestId.current) {
          abortController.current = null;
          setIsCalculating(false);
        }
      }
    },
    []
  );

  return (
    <ShippingCalculationContext.Provider
      value={{ isCalculating, calculateShipping, cancelCalculation }}
    >
      {children}
    </ShippingCalculationContext.Provider>
  );
}