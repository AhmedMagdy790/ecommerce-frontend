export interface SnapshotFailureItem {
  path: string;
  reason: string;
}

export interface SnapshotSkippedItem {
  path: string;
  reason: string;
}

export interface SnapshotReport {
  uploaded: string[];
  skipped: SnapshotSkippedItem[];
  failed: Array<string | SnapshotFailureItem>;
}

export interface PublishSnapshotPayload<TExtra = Record<string, never>> {
  force?: boolean;
  locales?: string[];
  fresh_cache?: boolean;
  extra?: TExtra;
}