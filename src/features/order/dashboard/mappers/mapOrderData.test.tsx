import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterAll,
} from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import axiosInstance from "@/api/axios-instance";
import { useOrders } from "@/features/order/hook/useOrders";
import { mapOrderData, mapOrdersList } from "./mapOrderData";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  };
}

function getTestAccessToken(): string | undefined {
  const env = import.meta.env as Record<string, string | undefined>;
  return process.env.TEST_ACCESS_TOKEN || env.VITE_TEST_ACCESS_TOKEN;
}

describe("mapOrderData with live backend via useOrders", () => {
  let interceptorId: number | undefined;
  const previousAdapter = axiosInstance.defaults.adapter;

  beforeAll(() => {
    const token = getTestAccessToken();
    if (!token) {
      throw new Error(
        "Set TEST_ACCESS_TOKEN or VITE_TEST_ACCESS_TOKEN in .env / environment."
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

  it("maps live orders from useOrders and validates mapped fields", async () => {
    const { result } = renderHook(() => {
      const { orders: rawOrders, isLoading, isError } = useOrders();
      return { rawOrders, isLoading, isError };
    }, {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false), {
      timeout: 10000,
    });

    expect(result.current.isError).toBe(false);
    expect(result.current.rawOrders.length).toBeGreaterThan(0);

    console.log("result", result)

    // تحويل القائمة كاملة والتحقق من أول عنصر
    const mappedOrders = mapOrdersList(
      result.current.rawOrders as Parameters<typeof mapOrdersList>[0]
    );

    expect(mappedOrders).toHaveLength(result.current.rawOrders.length);

    const firstRaw = result.current.rawOrders[0];
    const firstMapped = mapOrderData(
      firstRaw as Parameters<typeof mapOrderData>[0]
    );

    expect(firstMapped.id).toBe(firstRaw.id);
    expect(firstMapped.order_number).toBe(firstRaw.order_number);
    expect(firstMapped.status).toBe(firstRaw.status);

    // الحقول الإضافية والتطبيع المتوقع من mapOrderData
    expect(firstMapped.idempotency_key).toBeNull();
    expect(firstMapped.coupon).toBeNull();
    expect(Array.isArray(firstMapped.payment.attempts)).toBe(true);
    expect(Array.isArray(firstMapped.items)).toBe(true);
    expect(typeof firstMapped.items_count).toBe("number");
    expect(firstMapped.amounts).toMatchObject({
      currency: expect.any(String),
      total_amount: expect.any(Number),
    });
  });
});