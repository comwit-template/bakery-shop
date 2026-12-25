"use client";
import Link from "next/link";
import { Suspense } from "react";
import { Gift, Search, ShoppingBag, UserRound } from "lucide-react";
import { useMobile } from "@comwit/ui";
import { useCart } from "@/services/app/state/cart";
import { useCatalog } from "@/services/app/state/catalog";
import { useUser } from "@/services/app/state/user";
import { Recover } from "@/lib/components/recover";
import type { StorefrontView } from "@/lib/storefront";
import { shopInfo } from "@/lib/shop-info";
import { contentMenus } from "@/lib/ui-text";
import { useHydrated } from "@/lib/use-hydrated";
import { AnnouncementBar } from "@/services/app/_components/announcement-bar";

// Non-tab desktop routes have no mobile back bar. Keep their navigation in the group.
export function DesktopShopNavigation() {
  const { isMobile, detected } = useMobile();
  return detected && !isMobile ? <StoreHeader desktop /> : null;
}

export function ShopHeader() {
  const { isMobile } = useMobile();
  return <StoreHeader desktop={!isMobile} />;
}

/** 띠 안내와 메뉴는 같은 홈 내용으로 그린다. 기다리는 동안과 홈 내용을 못 받았을 때도 가게 이름과 도구는 보인다. */
function StoreHeader({ desktop }: { desktop: boolean }) {
  return (
    <Recover fallback={<PlainHeader desktop={desktop} />}>
      <Suspense fallback={<StoreNavigation desktop={desktop} home={null} />}>
        <LoadedHeader desktop={desktop} />
      </Suspense>
    </Recover>
  );
}

/** 홈 내용을 못 받았을 때. 띠와 콘텐츠 메뉴만 빠지고 품목은 따로 불러 남긴다. */
function PlainHeader({ desktop }: { desktop: boolean }) {
  const categories = useCatalog((s) => s.categories.load()).data;
  return (
    <StoreNavigation desktop={desktop} home={null} categories={categories} />
  );
}

function LoadedHeader({ desktop }: { desktop: boolean }) {
  const home = useCatalog((s) => s.home.suspend()).data;
  return (
    <>
      <AnnouncementBar items={home?.announcements ?? []} />
      <StoreNavigation desktop={desktop} home={home} />
    </>
  );
}

function StoreNavigation({
  desktop,
  home,
  categories = home?.categories,
}: {
  desktop: boolean;
  home: StorefrontView | null;
  categories?: StorefrontView["categories"];
}) {
  return (
    <header className="bh-header">
      <div className="bh-header-row">
        <Link href="/" className="bh-wordmark">
          <img src="/pwa/icon-192.png" alt="" width={32} height={32} />
          {home?.name ?? shopInfo.name}
        </Link>
        {desktop && (
          <nav aria-label="쇼핑 메뉴" className="bh-menu">
            <Link href="/products">전체</Link>
            {categories?.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.id}`}
              >
                {category.name}
              </Link>
            ))}
            {contentMenus.map(
              ({ menu, href, label }) =>
                home?.menus[menu] && (
                  <Link key={href} href={href}>
                    {label}
                  </Link>
                ),
            )}
          </nav>
        )}
        <div className="bh-tools">
          <Link href="/gift" className="bh-gift-link">
            <Gift aria-hidden="true" />
            선물 상자
          </Link>
          {desktop ? (
            <>
              <Link href="/products?search=" aria-label="상품 찾기">
                <Search aria-hidden="true" />
              </Link>
              <Link href="/account" aria-label="내 계정">
                <UserRound aria-hidden="true" />
              </Link>
              <CartLink />
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}

function CartLink() {
  const me = useUser((s) => s.me.data);
  const hydrated = useHydrated();
  const saved = useCart((s) => (me ? s.cart.load(me.id) : s.cart)).data;
  const cart = hydrated ? saved : null;
  const count = [...(cart?.items ?? []), ...(cart?.boxes ?? [])].reduce(
    (sum, line) => sum + line.quantity,
    0,
  );
  return (
    <Link
      href="/cart"
      aria-label={count ? `장바구니, ${count}개` : "장바구니"}
      className="bh-cart-link"
    >
      <ShoppingBag aria-hidden="true" />
      {count > 0 && <b aria-hidden="true">{count}</b>}
    </Link>
  );
}
