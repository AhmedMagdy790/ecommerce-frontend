interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const entries = new Map<string, CacheEntry<unknown>>();
const pendingRequests = new Map<string, Promise<unknown>>();
const generations = new Map<string, number>();

const getGeneration = (key: string) =>
  generations.get(key) ?? 0;

const bumpGeneration = (key: string) => {
  generations.set(key, getGeneration(key) + 1);
};

export const requestCache = {
  get<T>(key: string): T | undefined {
    const entry = entries.get(key);

    if (!entry) return undefined;

    if (entry.expiresAt <= Date.now()) {
      entries.delete(key);
      return undefined;
    }

    return entry.data as T;
  },

  set<T>(
    key: string,
    data: T,
    ttlMs = 60_000,
    generation: number
  ) {
    // لا تحفظ استجابة طلب تم إبطالها أثناء تنفيذه.
    if (getGeneration(key) !== generation) return;

    entries.set(key, {
      data,
      expiresAt: Date.now() + ttlMs,
    });
  },

  getGeneration,

  getPending<T>(key: string): Promise<T> | undefined {
    return pendingRequests.get(key) as Promise<T> | undefined;
  },

  setPending<T>(key: string, promise: Promise<T>) {
    pendingRequests.set(key, promise);
  },

  removePending(key: string, promise: Promise<unknown>) {
    if (pendingRequests.get(key) === promise) {
      pendingRequests.delete(key);
    }
  },

  clearPrefix(prefix: string) {
    const keys = new Set([
      ...entries.keys(),
      ...pendingRequests.keys(),
      ...generations.keys(),
    ]);

    for (const key of keys) {
      if (!key.startsWith(prefix)) continue;

      bumpGeneration(key);
      entries.delete(key);
      pendingRequests.delete(key);
    }
  },

  clear() {
    const keys = new Set([
      ...entries.keys(),
      ...pendingRequests.keys(),
      ...generations.keys(),
    ]);

    for (const key of keys) {
      bumpGeneration(key);
    }

    entries.clear();
    pendingRequests.clear();
  },

  refresh(key: string) {
    // إجبار طلب جديد بدل إعادة استخدام القديم.
    bumpGeneration(key);
    entries.delete(key);
    pendingRequests.delete(key);
  },
};