import { useCallback, useRef, useState } from "react";
import { shippingService } from "@/services/shippingService";

type ShippingCalculationParams =
  Parameters<typeof shippingService.calculateShipping>[0];

export type ShippingCalculation =
  Awaited<ReturnType<typeof shippingService.calculateShipping>>;

export function useShippingCalculation() {
  const [isCalculating, setIsCalculating] = useState(false);
  const requestId = useRef(0);

  const cancelCalculation = useCallback(() => {
    requestId.current++;
    setIsCalculating(false);
  }, []);

  const calculateShipping = useCallback(
    async (
      params: ShippingCalculationParams
    ): Promise<ShippingCalculation | null> => {
      const currentRequest = ++requestId.current;

      setIsCalculating(true);

      try {
        const result = await shippingService.calculateShipping(params);

        if (currentRequest !== requestId.current) {
          return null;
        }

        return result;
      } catch (error) {
        if (currentRequest === requestId.current) {
          console.error("Calculate shipping error:", error);
        }

        return null;
      } finally {
        if (currentRequest === requestId.current) {
          setIsCalculating(false);
        }
      }
    },
    []
  );

  return {
    calculateShipping,
    cancelCalculation,
    isCalculating,
  };
}