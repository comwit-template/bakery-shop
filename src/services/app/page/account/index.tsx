"use client";
import Link from "next/link";
import { Suspense } from "react";
import {
  BookOpen,
  CalendarHeart,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Gift,
  Megaphone,
  ShoppingBag,
  TicketPercent,
  type LucideIcon,
} from "lucide-react";
import type { StorefrontMenus } from "@/lib/storefront";
import { useCatalog } from "@/services/app/state/catalog";
import { useUser } from "@/services/app/state/user";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { sampleShop } from "@/lib/shop-mode";
import { ShopFooter } from "@/services/app/_components/shop-footer";
type Row = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** 내용이 있을 때만 나오는 줄. */
  menu?: keyof StorefrontMenus;
};
const mine: Row[] = [
  { href: "/account/orders", label: "주문 내역", icon: ClipboardList },
  {
    href: "/account/coupons",
    label: "쿠폰",
    icon: TicketPercent,
    menu: "coupons",
  },
  { href: "/cart", label: "장바구니", icon: ShoppingBag },
  { href: "/gift", label: "선물 상자 담기", icon: Gift },
];
const shop: Row[] = [
  { href: "/events", label: "이벤트", icon: CalendarHeart, menu: "events" },
  { href: "/magazine", label: "매거진", icon: BookOpen, menu: "articles" },
  { href: "/notices", label: "공지", icon: Megaphone, menu: "notices" },
  { href: "/faq", label: "자주 묻는 것", icon: CircleHelp, menu: "faqs" },
];

function Rows({ rows }: { rows: Row[] }) {
  const menus = useCatalog((s) => s.home.suspend()).data?.menus;
  return (
    <ul className="bh-orders">
      {rows
        .filter(({ menu }) => !menu || menus?.[menu])
        .map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href}>
              <Icon aria-hidden="true" />
              <div>
                <strong>{label}</strong>
              </div>
              <ChevronRight aria-hidden="true" />
            </Link>
          </li>
        ))}
    </ul>
  );
}

export default function Account() {
  const user = useUser((s) => ({
    me: s.me.data,
    busy: s.isLoading,
    actions: s.actions,
  }));
  return (
    <AppScreen>
      <main className="bh-page bh-order">
        <h1>{user.me?.name ?? "마이"}</h1>
        {user.me ? (
          <>
            {sampleShop && (
              <p className="bh-note">
                견본 상점이라 로그인 없이 볼 수 있어요. 주문은 이 브라우저에만
                남아요.
              </p>
            )}
            <Suspense fallback={<div className="min-h-64" />}>
              <Rows rows={mine} />
            </Suspense>
            {!sampleShop && (
              <Button
                variant="outline"
                disabled={user.busy}
                onClick={() => void user.actions.signOut()}
              >
                로그아웃
              </Button>
            )}
          </>
        ) : (
          <div className="flex gap-3">
            <Button asChild size="lg">
              <Link href="/login">로그인</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/signup">회원가입</Link>
            </Button>
          </div>
        )}
        <Suspense fallback={null}>
          <Rows rows={shop} />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}
