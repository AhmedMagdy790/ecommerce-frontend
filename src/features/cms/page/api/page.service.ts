// src/features/cms/page/api/page.service.ts
import { adminApi } from "@/api/client";
import type { SuccessApiResponse } from "@/shared/types/api.types";
import { createFormData } from "@/shared/utils/api-helpers";
import type { Page } from "../model/types/page.types";
import type { CreatePageDto, UpdatePageDto } from "../model/types/page.dto";
import type { PageListResponse } from "../model/types/page.api";
import type { TranslatedText } from "@/shared/types/types";

export interface CmsSnapshotOption {
  id: number | string;
  slug: string;
  is_active: boolean;
}

export interface CmsSnapshotOptionsResponse {
  slugs: CmsSnapshotOption[];
  locales: string[];
  modes: Array<"sync" | "publish" | "prune_only">;
}

export interface CmsSnapshotPayload {
  slugs?: string[];
  locales?: string[];
  force?: boolean;
  fresh_cache?: boolean;
}

export interface CmsSnapshotReport {
  uploaded: string[];
  skipped: Array<{ path: string; reason: string }>;
  failed: string[];
  deleted?: string[];
}

export const pageServices = {
  getAll(params?: Record<string, any>) {
    return adminApi.getPages<PageListResponse>(params);
  },

  getPageById(id: number | string) {
    return adminApi.getPageById<
      SuccessApiResponse<{ page: Page<TranslatedText> }>
    >(id);
  },

  // مرادف متوافق مع createCrudStore
  getById(id: number | string) {
    return this.getPageById(id);
  },

  create(payload: CreatePageDto) {
    return adminApi.createPage<
      SuccessApiResponse<{ page: Page<TranslatedText> }>,
      FormData
    >(createFormData(payload));
  },

  update(id: number | string, payload: UpdatePageDto) {
    const formData = createFormData(payload);
    formData.append("_method", "PUT");

    return adminApi.patchPage<
      SuccessApiResponse<{ page: Page<TranslatedText> }>,
      FormData
    >(id, formData);
  },

  toggleStatus(id: number | string) {
    return adminApi.togglePageStatus<
      SuccessApiResponse<{ page: Page<TranslatedText> }>
    >(id);
  },

  delete(id: number | string) {
    return adminApi.deletePage<SuccessApiResponse<null>>(id);
  },

  // R2 CMS Snapshots (التحكم اليدوي من Dashboard)
  getSnapshotOptions(opts?: { force?: boolean }) {
    return adminApi.getCmsSnapshotOptions<
      SuccessApiResponse<CmsSnapshotOptionsResponse>
    >(opts);
  },

  syncSnapshots(payload?: CmsSnapshotPayload) {
    return adminApi.syncCmsSnapshots<
      SuccessApiResponse<{ report: CmsSnapshotReport }>,
      CmsSnapshotPayload
    >(payload);
  },

  publishSnapshots(payload?: CmsSnapshotPayload) {
    return adminApi.publishCmsSnapshots<
      SuccessApiResponse<{ report: CmsSnapshotReport }>,
      CmsSnapshotPayload
    >(payload);
  },

  publishPageSnapshot(slug: string, payload?: Omit<CmsSnapshotPayload, "slugs">) {
    return adminApi.publishCmsPageSnapshot<
      SuccessApiResponse<{ slug: string; report: CmsSnapshotReport }>,
      Omit<CmsSnapshotPayload, "slugs">
    >(slug, payload);
  },
};

export default pageServices;