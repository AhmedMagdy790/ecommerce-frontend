import { adminApi } from "@/api/client";
import type { SuccessApiResponse } from "@/shared/types/api.types";
import type {
  NavigationSnapshotExtra,
  NavigationSnapshotReport,
  PublishNavigationSnapshotPayload,
} from "../model/types/navigation.types";

export type {
  NavigationSnapshotExtra,
  NavigationSnapshotReport,
  PublishNavigationSnapshotPayload,
};

export const publishNavigationSnapshots = (
  payload: PublishNavigationSnapshotPayload = {}
) => {
  return adminApi.publishNavigationSnapshots<
    SuccessApiResponse<{ report: NavigationSnapshotReport }>,
    PublishNavigationSnapshotPayload
  >(payload);
};