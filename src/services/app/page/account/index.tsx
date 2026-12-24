"use client";
import Link from "next/link";
import { ChevronRight, ClipboardList, Gift, ShoppingBag } from "lucide-react";
import { useUser } from "@/services/app/state/user";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { sampleShop } from "@/lib/shop-mode";
import { ShopFooter } from "@/services/app/_components/shop-footer";
const menu = [
  { href: "/account/orders", label: "주문 내역", icon: ClipboardList },
  { href: "/cart", label: "장바구니", icon: ShoppingBag },
  { href: "/gift", label: "선물 상자 담기", icon: Gift },
];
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
            <ul className="bh-orders">
              {menu.map(({ href, label, icon: Icon }) => (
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
      </main>
      <ShopFooter />
    </AppScreen>
  );
}
