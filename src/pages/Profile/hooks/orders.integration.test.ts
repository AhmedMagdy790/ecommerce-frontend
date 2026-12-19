import { describe, it, expect } from "vitest";
import { loadEnv } from "vite";

import type { Order } from "@/features/order/model/types/order.types";

const env = loadEnv("test", process.cwd(), "");

const API_URL = env.VITE_API_URL;
const TOKEN = env.TEST_ACCESS_TOKEN;

interface MyOrdersResponse {
  data: {
    items: Order<string>[];
  };
}

describe("My Orders API Integration", () => {
  it("fetches real user orders and validates resource structure", async () => {
    if (!API_URL || !TOKEN) {
      throw new Error("Missing integration test environment variables");
    }

    const response = await fetch(
      `${API_URL}/api/v1/orders/my-orders`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${TOKEN}`,
        },
      }
    );

    const responseBody: unknown = await response.json();

    if (!response.ok) {
      console.error("Status:", response.status);
      console.error("Backend response:", responseBody);

      throw new Error(`Backend request failed: ${response.status}`);
    }

    expect(response.status).toBe(200);

    const result = responseBody as MyOrdersResponse;

    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data.items)).toBe(true);

    for (const order of result.data.items) {
      // Basic fields
      expect(typeof order.id).toBe("number");
      expect(typeof order.order_number).toBe("string");
      expect(order.status).toBeDefined();

      // Customer
      expect(order.customer).toBeDefined();
      expect(order.customer).toHaveProperty("name");
      expect(order.customer).toHaveProperty("phone_primary");
      expect(order.customer).toHaveProperty("email");
      expect(order.customer).toHaveProperty("type");

      // Payment
      expect(order.payment).toBeDefined();
      expect(order.payment).toHaveProperty("status");
      expect(order.payment).toHaveProperty("method");

      // Amounts
      expect(order.amounts).toBeDefined();

      expect(typeof order.amounts.sub_total).toBe("number");
      expect(typeof order.amounts.shipping_cost).toBe("number");
      expect(typeof order.amounts.discount_amount).toBe("number");
      expect(typeof order.amounts.total_amount).toBe("number");

      // Shipping
      expect(order.shipping).toBeDefined();
      expect(order.shipping).toHaveProperty("courier_id");
      expect(order.shipping).toHaveProperty("address");
      expect(order.shipping).toHaveProperty("tracking_number");

      // Dates
      expect(typeof order.created_at).toBe("string");
      expect(typeof order.updated_at).toBe("string");

      // Items
      if (order.items !== undefined) {
        expect(Array.isArray(order.items)).toBe(true);

        for (const item of order.items) {
          expect(typeof item.id).toBe("number");
          expect(typeof item.name).toBe("string");
          expect(typeof item.quantity).toBe("number");
          expect(item.quantity).toBeGreaterThan(0);
        }
      }

      // Payment attempts
      if (order.payment.attempts !== undefined) {
        expect(Array.isArray(order.payment.attempts)).toBe(true);

        for (const attempt of order.payment.attempts) {
          expect(typeof attempt.id).toBe("number");
          expect(typeof attempt.can_resume).toBe("boolean");
        }
      }
    }

    console.log(
      `Successfully validated ${result.data.items.length} orders`
    );
  });
});