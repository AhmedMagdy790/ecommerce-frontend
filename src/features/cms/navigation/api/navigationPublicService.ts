import { storeApi } from "@/api/client";
import { readFromSource } from "@/api/r2-source";
import { buildSnapshotPath } from "@/api/snapshot-source";
import { extractNavMenu } from "../dashboard/mappers/navigation.mapper";
import type { SuccessApiResponse } from "@/shared/types/api.types";
import type { MappedNavMenu, MenuApiResponse } from "../model/types/navigation.types";

export const navigationPublicService = {
  async getNavigationMenu(
    location: string,
    lang: string = "ar",
  ): Promise<MappedNavMenu | null> {
    const safeLocation = location.trim().replace(/^\/+|\/+$/g, "");
    const safeLang = lang.trim().replace(/^\/+|\/+$/g, "") || "ar";

    if (!safeLocation) return null;

    const response = await readFromSource<MenuApiResponse>({
      r2Path: buildSnapshotPath(
        `v1/shop/navigation/menu-${safeLocation}-${safeLang}.json`,
      ),
      apiCall: () =>
        storeApi.getNavigationMenu<SuccessApiResponse<MenuApiResponse>>(
          safeLocation,
        ),
    });

    return extractNavMenu(response.data);
  },
};