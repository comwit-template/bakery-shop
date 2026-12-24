"use client";
import Link from "next/link";
import { Gift, Search, ShoppingBag, UserRound } from "lucide-react";
import { useMobile } from "@comwit/ui";
import { useCart } from "@/services/app/state/cart";
import { useCatalog } from "@/services/app/state/catalog";
import { useUser } from "@/services/app/state/user";
import { shopInfo } from "@/lib/shop-info";
import { useHydrated } from "@/lib/use-hydrated";

// Non-tab desktop routes have no mobile back bar. Keep their navigation in the group.
export function DesktopShopNavigation() {
  const { isMobile, detected } = useMobile();
  return detected && !isMobile ? <StoreNavigation desktop /> : null;
}

export function ShopHeader() {
  const { isMobile } = useMobile();
  return <StoreNavigation desktop={!isMobile} />;
}

function StoreNavigation({ desktop }: { desktop: boolean }) {
  const home = useCatalog((s) => s.home.load()).data;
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
            {home?.categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.id}`}
              >
                {category.name}
              </Link>
            ))}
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
