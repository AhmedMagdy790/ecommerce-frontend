import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type VariantId = number | string;

interface CheckoutSelectionState {
  selectedItems: number[];
  hasHydrated: boolean;

  setHasHydrated: (value: boolean) => void;

  toggleItem: (id: VariantId) => void;
  toggleAll: (ids: VariantId[]) => void;

  isSelected: (id: VariantId) => boolean;
  removeItem: (id: VariantId) => void;
  resetSelection: () => void;

  clearSelection: () => void;
}

function normalizeId(id: VariantId): number | null {
  const normalized = Number(id);

  return Number.isSafeInteger(normalized) && normalized > 0 ? normalized : null;
}

export const useCheckoutSelectionStore = create<CheckoutSelectionState>()(
  persist(
    (set, get) => ({
      selectedItems: [],
      hasHydrated: false,

      toggleItem: (id) => {
        const normalizedId = normalizeId(id);
        if (normalizedId === null) return;

        set((state) => ({
          selectedItems: state.selectedItems.includes(normalizedId)
            ? state.selectedItems.filter(
                (selectedId) => selectedId !== normalizedId,
              )
            : [...state.selectedItems, normalizedId],
        }));
      },

      toggleAll: (ids) => {
        const validIds = [
          ...new Set(
            ids.map(normalizeId).filter((id): id is number => id !== null),
          ),
        ];

        if (validIds.length === 0) return;

        const selectedIds = new Set(get().selectedItems);

        const allSelected = validIds.every((id) => selectedIds.has(id));

        set((state) => ({
          selectedItems: allSelected
            ? state.selectedItems.filter((id) => !validIds.includes(id))
            : [
                ...state.selectedItems.filter((id) => !validIds.includes(id)),
                ...validIds,
              ],
        }));
      },

      isSelected: (id) => {
        const normalizedId = normalizeId(id);
        return (
          normalizedId !== null && get().selectedItems.includes(normalizedId)
        );
      },

      removeItem: (id) => {
        const normalizedId = normalizeId(id);
        if (normalizedId === null) return;

        set((state) => ({
          selectedItems: state.selectedItems.filter(
            (selectedId) => selectedId !== normalizedId,
          ),
        }));
      },

      resetSelection: () => set({ selectedItems: [] }),

      setHasHydrated: (value) => set({ hasHydrated: value }),

      clearSelection: () => set({ selectedItems: [] }),
    }),
    {
      name: "checkout-selection",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ selectedItems: state.selectedItems }),
      migrate: (persisted: any, version) => {
        if (version < 1 && Array.isArray(persisted?.selectedItems)) {
          return {
            selectedItems: persisted.selectedItems
              .map((i: unknown) =>
                typeof i === "object" && i !== null
                  ? Number((i as { product_variant_id: string }).product_variant_id)
                  : Number(i),
              )
              .filter((n: number) => Number.isSafeInteger(n) && n > 0),
          };
        }
        return persisted;
      },
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    }
  ),
);