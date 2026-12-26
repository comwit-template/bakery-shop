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
import { Recover } from "@/lib/components/recover";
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
  { href: "/gift", label: "선물 상자 구성하기", icon: Gift },
];
const shop: Row[] = [
  { href: "/events", label: "이벤트", icon: CalendarHeart, menu: "events" },
  { href: "/magazine", label: "매거진", icon: BookOpen, menu: "articles" },
  { href: "/notices", label: "공지", icon: Megaphone, menu: "notices" },
  { href: "/faq", label: "자주 묻는 질문", icon: CircleHelp, menu: "faqs" },
];

function ContentRows({ rows }: { rows: Row[] }) {
  const menus = useCatalog((s) => s.home.suspend()).data?.menus;
  return <Rows rows={rows} menus={menus} />;
}

/** `menus` 가 없으면 늘 있는 줄만 나온다. */
function Rows({ rows, menus }: { rows: Row[]; menus?: StorefrontMenus }) {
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
                로그인 없이 이용할 수 있습니다. 견본 주문은 이 브라우저에만
                저장합니다.
              </p>
            )}
            <Recover fallback={<Rows rows={mine} />}>
              <Suspense fallback={<div className="min-h-64" />}>
                <ContentRows rows={mine} />
              </Suspense>
            </Recover>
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
        <Recover fallback={null}>
          <Suspense fallback={null}>
            <ContentRows rows={shop} />
          </Suspense>
        </Recover>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}
