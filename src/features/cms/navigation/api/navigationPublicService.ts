import { storeApi } from "@/api/client";
import { readFromSource } from "@/api/r2-source";
import { extractNavMenu } from "../dashboard/mappers/navigation.mapper";
import type { SuccessApiResponse } from "@/shared/types/api.types";
import type { MappedNavMenu, MenuApiResponse } from "../model/types/navigation.types";

export const navigationPublicService = {
  async getNavigationMenu(
    location: string,
    lang: string = "ar",
  ): Promise<MappedNavMenu | null> {
    const safeLocation = location.trim();

    if (!safeLocation) return null;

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