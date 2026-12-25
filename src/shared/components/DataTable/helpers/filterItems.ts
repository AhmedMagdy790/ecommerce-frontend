function getNestedValue(obj: any, path: string): unknown {
  return path.split(".").reduce((acc, part) => acc?.[part], obj);
}

function toSearchableString(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (typeof value === "object") {
    return Object.values(value as Record<string, unknown>)
      .filter((v) => typeof v === "string" || typeof v === "number")
      .join(" ");
  }
  return "";
}

export function filterItems<T>(
  items: T[],
  search: string,
  filters: Record<string, unknown>,
  searchableFields: (keyof T | string)[] = []
): T[] {
  const normalizedSearch = search.trim().toLowerCase();

  return items.filter((item) => {
    // =========================
    // Search
    // =========================
    if (normalizedSearch && searchableFields.length > 0) {
      const matchesSearch = searchableFields.some((field) => {
        const fieldStr = String(field);
        const value = fieldStr.includes(".")
          ? getNestedValue(item, fieldStr)
          : item[field as keyof T];

        return toSearchableString(value).toLowerCase().includes(normalizedSearch);
      });

      if (!matchesSearch) {
        return false;
      }
    }

    // =========================
    // Filters
    // =========================
    const matchesFilters = Object.entries(filters).every(([key, value]) => {
      if (value === "" || value == null) {
        return true;
      }

      const record = item as Record<string, unknown>;

      // توافق فلتر status ("active" | "inactive") مع الحقول المنطقية is_active
      if (key === "status" && (value === "active" || value === "inactive")) {
        const expectedActive = value === "active";

        if (typeof record.is_active === "boolean") {
          return record.is_active === expectedActive;
        }

        if (typeof record.status === "string") {
          return record.status.toLowerCase() === value;
        }

        return false;
      }

      const itemValue = key.includes(".")
        ? getNestedValue(item, key)
        : item[key as keyof T];

      if (typeof itemValue === "boolean" && typeof value === "string") {
        const normalized = value.toLowerCase();
        if (normalized === "true" || normalized === "active" || normalized === "1") {
          return itemValue === true;
        }
        if (normalized === "false" || normalized === "inactive" || normalized === "0") {
          return itemValue === false;
        }
      }

      return (
        itemValue != null &&
        String(itemValue).toLowerCase() === String(value).toLowerCase()
      );
    });

    return matchesFilters;
  });
}