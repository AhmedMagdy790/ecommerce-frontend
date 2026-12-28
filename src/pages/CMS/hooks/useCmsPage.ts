import { useQuery } from "@tanstack/react-query";
import { useLang } from "@/shared/context/LanguageContext";
import { cmsService } from "@/features/cms/page/api/cmsService";
import type { Page } from "@/features/cms/page/model/types/page.types";
import type { SuccessApiResponse } from "@/shared/types/api.types";


export function useCmsPage(slug?: string | undefined) {
  const { lang } = useLang();

  return useQuery({
    queryKey: ["cms", "page", slug, lang],
    enabled: !!slug,
    queryFn: () => {
      if (!slug) {
        throw new Error("Missing page slug");
      }
      return cmsService.getPageBySlug(slug, lang);
    },
    select: (response: SuccessApiResponse<{ page: Page<string> }>) => response?.data?.page,
    staleTime: 0,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}