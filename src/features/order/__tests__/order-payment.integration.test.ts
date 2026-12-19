import { describe, it, expect } from "vitest";
import { loadEnv } from "vite";

import type { OrderDetailsResponse } from "../model/types/order.api";
import { mapOrderToViewModel } from "@/pages/Order/utils/order.mapper";
import type { OrderDetailsApi } from "../model/types/order-details.api.types";

const env = loadEnv("test", process.cwd(), "");

const API_URL = env.VITE_API_URL;
const ORDER_ID = env.VITE_TEST_ORDER_ID;
const TOKEN = env.TEST_ACCESS_TOKEN;

describe("Order API Integration", () => {
  it("fetches a real order and validates API types and mapper", async () => {
    if (!API_URL || !ORDER_ID || !TOKEN) {
      throw new Error("Missing integration test environment variables");
    }

    const response = await fetch(
      `${API_URL}/api/v1/orders/${ORDER_ID}`,
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${TOKEN}`,
        },
      }
    );

    expect(response.status).toBe(200);

    const result = (await response.json()) as OrderDetailsResponse;

    expect(result.status).toBe("success");

    const order = result.data.order;

    expect(order).toBeDefined();

    // TypeScript contract check
    const apiOrder: OrderDetailsApi = order;

    // API structure
    expect(apiOrder).toEqual(
      expect.objectContaining({
        id: expect.any(Number),
        order_number: expect.any(String),
        customer: expect.any(Object),
        amounts: expect.any(Object),
        shipping: expect.any(Object),
        items: expect.any(Array),
      })
    );

    // Payment
    expect(apiOrder.payment).toBeDefined();

    if (apiOrder.payment) {
      expect(["online", "offline", "transfer"]).toContain(
        apiOrder.payment.type
      );
    }

    // Mapper
    const mappedOrder = mapOrderToViewModel(apiOrder);

    expect(mappedOrder).toEqual(
      expect.objectContaining({
        id: apiOrder.id,
        orderNumber: apiOrder.order_number,
        status: apiOrder.status,
        totalAmount: Number(apiOrder.amounts.total_amount),
        currency: apiOrder.amounts.currency,
        isShippingFree: apiOrder.amounts.is_shipping_free,
      })
    );

    expect(mappedOrder.payment).toEqual(apiOrder.payment);
  });
});