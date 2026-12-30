import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterAll,
  expectTypeOf,
} from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useOrders } from "./useOrders";
import axiosInstance from "@/api/axios-instance";
import { API_ENDPOINTS } from "@/api/endpoints";
import { orderApi } from "@/api/client";
import type { Order } from "@/features/order/model/types/order.types";
import type { OrderListResponse } from "../model/types/order.api";
import type { TranslatedText } from "@/shared/types/types";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

function collectKeys(value: unknown, prefix = ""): string[] {
  if (!value || typeof value !== "object") return [];
  if (Array.isArray(value)) {
    return value.length > 0 ? collectKeys(value[0], `${prefix}[]`) : [];
  }

  const keys: string[] = [];
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${k}` : k;
    keys.push(path);
    if (v && typeof v === "object") {
      keys.push(...collectKeys(v, path));
    }
  }
  return keys;
}

const EXPECTED_ORDER_KEYS: string[] = [
  "id",
  "order_number",
  "coupon_id",
  "customer",
  "customer.name",
  "customer.phone_primary",
  "customer.phone_secondary",
  "customer.email",
  "customer.type",
  "status",
  "payment",
  "payment.status",
  "payment.method",
  "payment.attempts",
  "amounts",
  "amounts.sub_total",
  "amounts.shipping_cost",
  "amounts.discount_amount",
  "amounts.total_amount",
  "amounts.currency",
  "city",
  "shipping",
  "items_count",
  "notes",
  "cancel_reason",
  "created_at",
  "updated_at",
  "items",
];

describe("useOrders real backend test", () => {
  let interceptorId: number | undefined;
  const previousAdapter = axiosInstance.defaults.adapter;

  function getTestAccessToken(): string | undefined {
    const env = import.meta.env as Record<string, string | undefined>;
    return process.env.TEST_ACCESS_TOKEN || env.VITE_TEST_ACCESS_TOKEN;
  }

  beforeAll(() => {
    const token = getTestAccessToken();
    if (!token) {
      throw new Error(
        "Set TEST_ACCESS_TOKEN (or VITE_TEST_ACCESS_TOKEN) in environment or .env.test."
      );
    }

    axiosInstance.defaults.adapter = "http";

    interceptorId = axiosInstance.interceptors.request.use((config) => {
      config.adapter = "http";
      if (!config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  });

  beforeEach(() => {
    axiosInstance.defaults.adapter = "http";
  });

  afterAll(() => {
    axiosInstance.defaults.adapter = previousAdapter;
    if (interceptorId !== undefined) {
      axiosInstance.interceptors.request.eject(interceptorId);
    }
  });

  it("verifies OrderListResponse contract against hook types", () => {
    type ApiItems = OrderListResponse["data"]["items"];
    type HookOrders = ReturnType<typeof useOrders>["orders"];

    expectTypeOf<ApiItems>().toEqualTypeOf<Order<TranslatedText>[]>();
    expectTypeOf<OrderListResponse["data"]["pagination"]>().not.toBeUndefined();
    expectTypeOf<OrderListResponse["data"]["stats"]>().not.toBeUndefined();

    // لو كان Order<TranslatedText> لا يطابق Order<string> حرفيًا، اختبر التوافق هنا:
    expectTypeOf<HookOrders>().toEqualTypeOf<Order<string>[]>();
  });

  it("matches Order<string>[] hook return type", () => {
    type HookOrders = ReturnType<typeof useOrders>["orders"];
    expectTypeOf<HookOrders>().toEqualTypeOf<Order<string>[]>();
  });

  it("calls backend through useOrders and validates returned orders", async () => {
    const { result } = renderHook(() => useOrders(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false), {
      timeout: 10000,
    });

    expect(result.current.isError).toBe(false);

    const orders: Order<string>[] = result.current.orders;
    expect(Array.isArray(orders)).toBe(true);
    expect(orders.length).toBeGreaterThan(0);

    const first = orders[0];
    expect(typeof first.id).toBe("number");
    expect(typeof first.order_number).toBe("string");
    expect(typeof first.status).toBe("string");
    expect(first.amounts).toBeDefined();
    expect(first.payment).toBeDefined();
  });

  it("verifies raw orderApi.getMyOrders shape matches backend payload", async () => {
    expect(API_ENDPOINTS.orders.myOrders).toBe("/orders/my-orders");

    const raw = await orderApi.getMyOrders<{
      status?: string;
      data?: {
        items?: Array<Record<string, unknown>>;
        pagination?: { total?: number };
      };
    }>();

    expect(raw?.status).toBe("success");
    expect(Array.isArray(raw?.data?.items)).toBe(true);
    expect(raw?.data?.items?.length).toBeGreaterThan(0);
  });

  it("prints backend order keys and compares against frontend Order shape", async () => {
    expect(API_ENDPOINTS.orders.myOrders).toBe("/orders/my-orders");

    const raw = await orderApi.getMyOrders<{
      status?: string;
      data?: {
        items?: Array<Record<string, unknown>>;
        pagination?: { total?: number };
      };
    }>();

    expect(raw?.status).toBe("success");
    const firstBackendOrder = raw?.data?.items?.[0];
    expect(firstBackendOrder).toBeDefined();

    const backendKeys = Array.from(new Set(collectKeys(firstBackendOrder))).sort();
    const frontendKeys = Array.from(new Set(EXPECTED_ORDER_KEYS)).sort();

    const onlyInBackend = backendKeys.filter((k) => !frontendKeys.includes(k));
    const onlyInFrontend = frontendKeys.filter((k) => !backendKeys.includes(k));

    console.log("Backend top-level keys:", Object.keys(firstBackendOrder!));
    console.log("Keys only in backend (not in frontend list):", onlyInBackend);
    console.log("Keys only in frontend list (not in backend):", onlyInFrontend);

    for (const key of ["id", "order_number", "status", "payment", "amounts", "items"]) {
      expect(backendKeys).toContain(key);
    }
  });
});