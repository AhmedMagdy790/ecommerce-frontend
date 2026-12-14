import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";

import { useDataTable } from "../useDataTable";

interface Product {
  id: number;
  name: string;
}

const products: Product[] = [
  { id: 1, name: "Product 1" },
  { id: 2, name: "Product 2" },
];

const meta = {
  type: "server" as const,
  current_page: 1,
  last_page: 4,
  per_page: 5,
  total: 20,
};

function createDeferred() {
  let resolve!: () => void;

  const promise = new Promise<void>((res) => {
    resolve = res;
  });

  return { promise, resolve };
}

describe("useDataTable - Server Pagination", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("should fetch page 1 on initial render", async () => {
    const filterSideServer = vi.fn().mockResolvedValue(undefined);

    renderHook(() =>
      useDataTable<Product>({
        data: products,
        paginationMode: "server",
        filterSideServer,
        meta,
        pageSize: 5,
      })
    );

    await waitFor(() => {
      expect(filterSideServer).toHaveBeenCalledTimes(1);
    });

    expect(filterSideServer).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 1,
        per_page: 5,
        search: "",
      })
    );
  });

  it("should fetch selected page", async () => {
    const filterSideServer = vi.fn().mockResolvedValue(undefined);

    const { result } = renderHook(() =>
      useDataTable<Product>({
        data: products,
        paginationMode: "server",
        filterSideServer,
        meta,
        pageSize: 5,
      })
    );

    await waitFor(() => {
      expect(filterSideServer).toHaveBeenCalledTimes(1);
    });

    act(() => {
      result.current.handlePageChange(2);
    });

    await waitFor(() => {
      expect(filterSideServer).toHaveBeenCalledTimes(2);
    });

    expect(result.current.activeCurrentPage).toBe(2);

    expect(filterSideServer).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 2,
        per_page: 5,
      })
    );
  });

  it("should not fetch an invalid page", async () => {
    const filterSideServer = vi.fn().mockResolvedValue(undefined);

    const { result } = renderHook(() =>
      useDataTable<Product>({
        data: products,
        paginationMode: "server",
        filterSideServer,
        meta,
        pageSize: 5,
      })
    );

    await waitFor(() => {
      expect(filterSideServer).toHaveBeenCalledTimes(1);
    });

    act(() => {
      result.current.handlePageChange(5);
    });

    expect(filterSideServer).toHaveBeenCalledTimes(1);
    expect(result.current.activeCurrentPage).toBe(1);
  });

  it("should reset page to 1 when filters change", async () => {
    const filterSideServer = vi.fn().mockResolvedValue(undefined);

    const { result } = renderHook(() =>
      useDataTable<Product>({
        data: products,
        paginationMode: "server",
        filterSideServer,
        meta,
        pageSize: 5,
      })
    );

    await waitFor(() => {
      expect(filterSideServer).toHaveBeenCalledTimes(1);
    });

    act(() => {
      result.current.handlePageChange(2);
    });

    await waitFor(() => {
      expect(result.current.activeCurrentPage).toBe(2);
    });

    act(() => {
      result.current.setFilters({ category_id: 10 });
    });

    await waitFor(() => {
      expect(result.current.activeCurrentPage).toBe(1);
      expect(filterSideServer).toHaveBeenCalledWith(
        expect.objectContaining({
          page: 1,
          category_id: 10,
        })
      );
    });
  });

  it("should reset page to 1 when page size changes", async () => {
    const filterSideServer = vi.fn().mockResolvedValue(undefined);

    const { result } = renderHook(() =>
      useDataTable<Product>({
        data: products,
        paginationMode: "server",
        filterSideServer,
        meta,
        pageSize: 5,
      })
    );

    await waitFor(() => {
      expect(filterSideServer).toHaveBeenCalledTimes(1);
    });

    act(() => {
      result.current.handlePageChange(2);
    });

    await waitFor(() => {
      expect(result.current.activeCurrentPage).toBe(2);
    });

    act(() => {
      result.current.handlePageSizeChange(10);
    });

    await waitFor(() => {
      expect(filterSideServer).toHaveBeenCalledWith(
        expect.objectContaining({
          page: 1,
          per_page: 10,
        })
      );
    });
  });
});


it("should reuse the same pending request when the same page is clicked twice", async () => {
  const page2Request = createDeferred();

  const filterSideServer = vi.fn(({ page }) => {
    if (page === 2) return page2Request.promise;
    return Promise.resolve();
  });

  const { result } = renderHook(() =>
    useDataTable<Product>({
      data: products,
      paginationMode: "server",
      filterSideServer,
      meta,
      pageSize: 5,
    })
  );

  // انتظر طلب الصفحة الأولى
  await waitFor(() => {
    expect(filterSideServer).toHaveBeenCalledTimes(1);
  });

  // انتقل إلى الصفحة الثانية
  act(() => {
    result.current.handlePageChange(2);
  });

  await waitFor(() => {
    expect(filterSideServer).toHaveBeenCalledTimes(2);
  });

  // اضغط على الصفحة الثانية مرة أخرى قبل انتهاء الطلب
  act(() => {
    result.current.handlePageChange(2);
  });

  // يجب ألا يُرسل طلب ثالث
  expect(filterSideServer).toHaveBeenCalledTimes(2);

  // أنهِ الطلب
  await act(async () => {
    page2Request.resolve();
    await page2Request.promise;
  });
});

it("should send a new request when revisiting a page after its previous request completes", async () => {
  const filterSideServer = vi.fn().mockResolvedValue(undefined);

  const { result } = renderHook(() =>
    useDataTable<Product>({
      data: products,
      paginationMode: "server",
      filterSideServer,
      meta,
      pageSize: 5,
    })
  );

  // الطلب الأول: الصفحة 1
  await waitFor(() => {
    expect(filterSideServer).toHaveBeenCalledTimes(1);
  });

  // الصفحة 2
  act(() => {
    result.current.handlePageChange(2);
  });

  await waitFor(() => {
    expect(filterSideServer).toHaveBeenCalledTimes(2);
  });

  // الصفحة 3
  act(() => {
    result.current.handlePageChange(3);
  });

  await waitFor(() => {
    expect(filterSideServer).toHaveBeenCalledTimes(3);
  });

  // الرجوع إلى الصفحة 2 بعد انتهاء طلبها السابق
  act(() => {
    result.current.handlePageChange(2);
  });

  await waitFor(() => {
    expect(filterSideServer).toHaveBeenCalledTimes(4);
  });

  expect(filterSideServer).toHaveBeenLastCalledWith(
    expect.objectContaining({
      page: 2,
      per_page: 5,
    })
  );
});

it("should allow requests for different pages concurrently", async () => {
  const page2Request = createDeferred();
  const page3Request = createDeferred();

  const filterSideServer = vi.fn(({ page }) => {
    if (page === 2) return page2Request.promise;
    if (page === 3) return page3Request.promise;
    return Promise.resolve();
  });

  const { result } = renderHook(() =>
    useDataTable<Product>({
      data: products,
      paginationMode: "server",
      filterSideServer,
      meta,
      pageSize: 5,
    })
  );

  await waitFor(() => {
    expect(filterSideServer).toHaveBeenCalledTimes(1);
  });

  // ابدأ طلب الصفحة 2
  act(() => {
    result.current.handlePageChange(2);
  });

  // ابدأ طلب الصفحة 3 قبل انتهاء الصفحة 2
  act(() => {
    result.current.handlePageChange(3);
  });

  await waitFor(() => {
    expect(filterSideServer).toHaveBeenCalledTimes(3);
  });

  expect(filterSideServer).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({ page: 2 })
  );

  expect(filterSideServer).toHaveBeenNthCalledWith(
    3,
    expect.objectContaining({ page: 3 })
  );

  // إنهاء الطلبين لتنظيف الاختبار
  await act(async () => {
    page2Request.resolve();
    page3Request.resolve();

    await Promise.all([
      page2Request.promise,
      page3Request.promise,
    ]);
  });
});
