import { storeApi } from "@/api/client";
import type { Page } from "../model/types/page.types";
import { readFromSource } from "@/api/r2-source";
import type { SuccessApiResponse } from "@/shared/types/api.types";

export const cmsService = {
  getPageBySlug(slug: string, lang: string): Promise<SuccessApiResponse<{ page: Page<string> }>> {
    return readFromSource<{ page: Page<string> }>({
      r2Path: `v1/cms/pages/${slug}-${lang}.json`,
      apiCall: () => storeApi.getPageBySlug<SuccessApiResponse<{ page: Page<string> }>>(slug),
    });
  },
};