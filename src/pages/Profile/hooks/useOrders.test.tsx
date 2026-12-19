import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { useOrders } from "./useOrders";
import { orderApi } from "@/api/client";
import type { Order } from "@/features/order/model/types/order.types";

vi.mock("@/api/client", () => ({
  orderApi: {
    getMyOrders: vi.fn(),
  },
}));

const mockedGetMyOrders = vi.mocked(orderApi.getMyOrders);

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  };
}

const API_URL = process.env.VITE_API_URL;
const ORDER_ID = process.env.VITE_TEST_ORDER_ID;
const TOKEN = process.env.TEST_ACCESS_TOKEN;

describe("Order API Integration", () => {
  it("fetches a real order", async () => {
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

    const result = await response.json();

    expect(result.data).toBeDefined();
  });
});

describe("useOrders", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns orders successfully", async () => {
    const mockOrders = [
      { id: 1, order_number: "ORD-001" },
      { id: 2, order_number: "ORD-002" },
    ] as Order<string>[];

    mockedGetMyOrders.mockResolvedValueOnce({
      data: {
        items: mockOrders,
      },
    } as Awaited<ReturnType<typeof orderApi.getMyOrders>>);

    const { result } = renderHook(() => useOrders(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.orders).toEqual(mockOrders);
    expect(result.current.isError).toBe(false);
    expect(result.current.error).toBeNull();
    expect(mockedGetMyOrders).toHaveBeenCalledOnce();
  });

  it("returns an empty array when there are no orders", async () => {
    mockedGetMyOrders.mockResolvedValueOnce({
      data: {
        items: [],
      },
    } as Awaited<ReturnType<typeof orderApi.getMyOrders>>);

    const { result } = renderHook(() => useOrders(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.orders).toEqual([]);
    expect(result.current.isError).toBe(false);
  });

  it("handles API errors", async () => {
    const error = new Error("Failed to fetch orders");

    mockedGetMyOrders.mockRejectedValueOnce(error);

    const { result } = renderHook(() => useOrders(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.orders).toEqual([]);
    expect(result.current.error).toBe(error);
  });
});