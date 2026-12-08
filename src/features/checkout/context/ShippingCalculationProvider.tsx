import { useState, type ReactNode } from "react";
import { ShippingCalculationContext } from "./ShippingCalculationContext";


export function ShippingCalculationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [calculatingShipping, setCalculatingShipping] = useState(false);

  return (
    <ShippingCalculationContext.Provider
      value={{ calculatingShipping, setCalculatingShipping }}
    >
      {children}
    </ShippingCalculationContext.Provider>
  );
}