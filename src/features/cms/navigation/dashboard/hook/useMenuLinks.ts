import { useQuery } from "@tanstack/react-query";
import { useLang } from "@/shared/context/LanguageContext";
import type { MappedNavMenu } from "../../model/types/navigation.types";
import { navigationKeys } from "../../api/navigation.keys";
import { navigationPublicService } from "../../api/navigationPublicService";

const emptyMenu = (location: string): MappedNavMenu => ({
  id: 0,
  name: location,
  location,
  isActive: true,
  items: [],
});

export const useMenuLinks = (location: string = "header") => {
  const { lang, dir, isRTL } = useLang();

  const query = useQuery({
    queryKey: navigationKeys.menuByLocation(location, lang),
    queryFn: () => navigationPublicService.getNavigationMenu(location, lang),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });

  const menuLinks: MappedNavMenu = query.data ?? emptyMenu(location);

  return {
    ...query,
    menuLinks,
    lang,
    dir,
    isRTL,
    isFetching: query.isFetching,
  };
};