import { storeApi } from "@/api/client";
import { readFromSource } from "@/api/r2-source";
import type { MenuApiResponse, NavMenu } from "../../../navigation/model/types/navigation.types";
import { extractNavMenu } from "../dashboard/mappers/navigation.mapper";
import type { SuccessApiResponse } from "@/shared/types/api.types";

export const navigationPublicService = {
  async getNavigationMenu(
    location: string = "header",
    lang: string = "ar",
  ): Promise<NavMenu | null> {
    const safeLocation = location.trim() || "header";

    const response = await readFromSource<MenuApiResponse>({
      r2Path: `v1/shop/navigation/menu-${safeLocation}-${lang}.json`,
      apiCall: () =>
        storeApi.getNavigationMenu<SuccessApiResponse<MenuApiResponse>>(
          safeLocation,
        ),
    });

    return extractNavMenu(response.data);
  },
};