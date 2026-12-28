export type EntityIdInput = number | string | boolean | null | undefined;
export type SelectValueInput = EntityIdInput | EntityIdInput[];

export function normalizeEntityId(value?: EntityIdInput): number | null {
  if (value === "" || value === null || value === undefined || typeof value === "boolean") {
    return null;
  }

  const parsed = typeof value === "number" ? value : Number(String(value).trim());

  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

export function resolveSelectEntityId(value?: SelectValueInput): number | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return normalizeEntityId(raw);
}