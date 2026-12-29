export type SnapshotEnv = "local" | "live";

export interface SnapshotSourceConfig {
  env: SnapshotEnv;
  prefix: string;
  baseUrl: string;
}

const normalizeSegment = (value: string): string =>
  value.trim().replace(/^\/+|\/+$/g, "");

export const resolveSnapshotEnv = (): SnapshotEnv => {
  const rawEnv = normalizeSegment(
    String(
      import.meta.env.VITE_R2_SNAPSHOT_ENV ?? import.meta.env.VITE_MODE ?? "",
    ),
  ).toLowerCase();

  if (rawEnv === "live" || rawEnv === "production" || rawEnv === "prod") {
    return "live";
  }

  if (rawEnv === "local" || rawEnv === "development" || rawEnv === "dev") {
    return "local";
  }

  return import.meta.env.PROD ? "live" : "local";
};

export const getSnapshotSourceConfig = (): SnapshotSourceConfig => {
  const env = resolveSnapshotEnv();
  const explicitPrefix = normalizeSegment(
    String(import.meta.env.VITE_R2_SNAPSHOT_PREFIX ?? ""),
  );

  const baseUrl = String(
    import.meta.env.VITE_R2_BASE_URL ?? import.meta.env.VITE_R2_PUBLIC_URL ?? "",
  )
    .trim()
    .replace(/\/+$/g, "");

  return {
    env,
    prefix: explicitPrefix || env,
    baseUrl,
  };
};

export const buildSnapshotPath = (relativePath: string): string => {
  const { prefix } = getSnapshotSourceConfig();
  const cleanPath = normalizeSegment(relativePath);

  return prefix ? `${prefix}/${cleanPath}` : cleanPath;
};

export const buildSnapshotUrl = (relativePath: string): string | null => {
  const { baseUrl } = getSnapshotSourceConfig();
  if (!baseUrl) {
    return null;
  }

  return `${baseUrl}/${buildSnapshotPath(relativePath)}`;
};

export const buildCmsPageSnapshotPath = (slug: string, lang: string): string => {
  const cleanSlug = normalizeSegment(slug);
  const cleanLang = normalizeSegment(lang);

  return buildSnapshotPath(`v1/cms/pages/${cleanSlug}-${cleanLang}.json`);
};