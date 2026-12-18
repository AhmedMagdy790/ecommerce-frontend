import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { describe, expect, it, vi } from "vitest";
import {
  createCrudStore,
  type CrudActions,
  type CrudState,
} from "../crud.actions";

interface Item {
  id: number;
  name: string;
}

interface ListResponse {
  items: Item[];
}

type Filters = Record<string, unknown>;
type TestStore = CrudState<Item> &
  CrudActions<Item, Record<string, never>, Record<string, never>, Filters>;

describe("createCrudStore", () => {
  it("applies a shared in-flight fetch when the same filters are requested twice", async () => {
    const items = [{ id: 1, name: "Gateway" }];
    const getAll = vi.fn().mockResolvedValue({ items });

    const createStoreSlice = createCrudStore<
      Item,
      Record<string, never>,
      Record<string, never>,
      Filters,
      ListResponse,
      Item,
      Item,
      void
    >({
      service: {
        getAll,
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
      extractItem: (response) => response,
      extractUpdate: (response) => response,
      extractList: (response) => response.items,
    });

    const store = create<TestStore>()(
      devtools(immer((set, get, api) => createStoreSlice(set, get, api)))
    );
    const filters = { page: 1 };

    await Promise.all([
      store.getState().fetch(filters),
      store.getState().fetch(filters),
    ]);

    expect(getAll).toHaveBeenCalledTimes(1);
    expect(store.getState().items).toEqual(items);
    expect(store.getState().isFetching).toBe(false);
  });
});
