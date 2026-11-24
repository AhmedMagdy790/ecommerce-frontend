
import { useLang } from "@/shared/context/LanguageContext";

import CartButton from "./CartButton";
import ProfileButton from "./ProfileButton";
import SearchButton from "../../../features/search/component/SearchButton";
import WishlistButton from "./WishlistButton";
import NavbarMoreMenu from "./NavbarMoreMenu";
import { useTranslation } from "react-i18next";

export default function NavbarActions() {
  const { isRTL} = useLang();
  const { t } = useTranslation("common");

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="flex shrink-0 items-center gap-1 sm:gap-1.5"
    >
      <div className="hidden sm:flex items-center gap-1 sm:gap-1.5">
        <SearchButton
          aria-label={t('buttons.search')}
        />
        <WishlistButton />
        <CartButton />
      </div>

      <div
        aria-hidden="true"
        className="mx-0.5 hidden h-5 w-px bg-border sm:block"
      />

      <ProfileButton />
      <NavbarMoreMenu />
    </div>
  );
}
