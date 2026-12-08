import { createContext, useContext } from "react";

interface ShippingCalculationContextType {
  calculatingShipping: boolean;
  setCalculatingShipping: (value: boolean) => void;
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