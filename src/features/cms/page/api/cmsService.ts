import { storeApi } from "@/api/client";
import { readFromSource } from "@/api/r2-source";
import { buildCmsPageSnapshotPath } from "@/api/snapshot-source";
import type { SuccessApiResponse } from "@/shared/types/api.types";
import type { Page } from "../model/types/page.types";

export const cmsService = {
  getPageBySlug(
    slug: string,
    lang: string,
  ): Promise<SuccessApiResponse<{ page: Page<string> }>> {
    return readFromSource<{ page: Page<string> }>({
      r2Path: buildCmsPageSnapshotPath(slug, lang),
      apiCall: () =>
        storeApi.getPageBySlug<SuccessApiResponse<{ page: Page<string> }>>(slug),
    });
  },
};