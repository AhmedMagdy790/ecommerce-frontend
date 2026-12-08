import { createContext, useContext } from "react";
import type {
  ShippingCalculationRequest,
  ShippingCalculationResponse,
} from "@/shared/utils/shipping";

interface ShippingCalculationContextType {
  isCalculating: boolean;
  calculateShipping: (
    params: ShippingCalculationRequest
  ) => Promise<ShippingCalculationResponse | null>;
  cancelCalculation: () => void;
}

export const ShippingCalculationContext =
  createContext<ShippingCalculationContextType | null>(null);

export function useShippingCalculation() {
  const context = useContext(ShippingCalculationContext);

  if (!context) {
    throw new Error(
      "useShippingCalculation must be used within ShippingCalculationProvider"
    );
  }

  return context;
}