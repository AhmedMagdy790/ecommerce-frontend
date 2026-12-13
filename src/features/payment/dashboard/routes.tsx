import type { RouteObject } from "react-router-dom";

export const paymentGatewayRoutes: RouteObject = {
  path: "payment-gateways",

  lazy: async () => {
    const module = await import("./components/PaymentLayout");

    return {
      Component: module.default,
    };
  },

  children: [
    {
      index: true,
      lazy: async () => {
        const module = await import("./pages/PaymentPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};