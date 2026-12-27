import type { PaginationMeta, SuccessApiResponse } from "@/shared/types/api.types";
import type { NavMenuItem } from "./navigation.types";
import type { TranslatedText } from "@/shared/types/types";
import type { NavMenuDTO } from "./navigation.dto";

export type NavMenuItemResponse = SuccessApiResponse<{
    item: NavMenuItem<TranslatedText>;
}>;

export type NavMenuItemsListResponse = SuccessApiResponse<{
    items: NavMenuItem<TranslatedText>[];
    pagination?: PaginationMeta;
}>;

export type NavMenuItemDeleteResponse = SuccessApiResponse<null>;

export interface MenuApiResponse {
  menu?: NavMenuDTO;
  data?: {
    menu?: NavMenuDTO;
  };
}