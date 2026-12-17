import AnnouncementBar from "@/components/announcement-bar";
import { AuthButtons } from "./auth-buttons";
import CartModal from "@/components/cart/modal";
import LogoSquare from "@/components/logo-square";
import { getMenu } from "@/lib/store";
import { Menu } from "@/lib/store/types";
import Link from "next/link";
import { Suspense } from "react";
import MobileMenu from "./mobile-menu";
import Search, { SearchSkeleton } from "./search";

const { SITE_NAME, COMPANY_NAME } = process.env;
const siteName = SITE_NAME || COMPANY_NAME || "Shoppier";

export async function Navbar() {
  const menu = await getMenu("next-js-frontend-header-menu");

  return (
    <>
      <AnnouncementBar />
      <nav className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-(--breakpoint-2xl) items-center justify-between gap-4 px-4 lg:px-6">
          <div className="flex flex-none items-center gap-2 md:hidden">
            <Suspense fallback={null}>
              <MobileMenu menu={menu} />
            </Suspense>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-6">
            <Link href="/" prefetch={true} className="flex flex-none items-center gap-2" aria-label={siteName}>
              <LogoSquare />
              <span className="text-sm font-medium tracking-tight md:hidden lg:block">{siteName}</span>
            </Link>

            {menu.length ? (
              <ul className="hidden items-center gap-6 text-sm md:flex">
                {menu.map((item: Menu) => (
                  <li key={item.title}>
                    <Link
                      href={item.path}
                      prefetch={true}
                      className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="hidden flex-1 justify-center md:flex">
            <Suspense fallback={<SearchSkeleton />}>
              <Search />
            </Suspense>
          </div>

          <div className="flex flex-none items-center gap-1">
            <AuthButtons />
            <CartModal />
          </div>
        </div>
      </nav>
    </>
  );
}
