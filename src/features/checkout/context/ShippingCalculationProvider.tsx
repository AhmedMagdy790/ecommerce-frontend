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

  const cancelCalculation = useCallback(() => {
    requestId.current++;
    setIsCalculating(false);
  }, []);

  const calculateShipping = useCallback(
    async (
      params: ShippingCalculationRequest
    ) => {
      const currentRequest = ++requestId.current;
      setIsCalculating(true);

      try {
        const calculation =
          await shippingService.calculateShipping(params);

        if (currentRequest !== requestId.current) {
          return null;
        }

        return calculation;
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

  return (
    <ShippingCalculationContext.Provider
      value={{ isCalculating, calculateShipping, cancelCalculation }}
    >
      {children}
    </ShippingCalculationContext.Provider>
  );
}