"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarDays, Trash2 } from "lucide-react";
import { formatArrival, formatMoney, type CartView } from "@/lib/commerce";
import { useHydrated } from "@/lib/use-hydrated";
import { useCart } from "@/services/app/state/cart";
import { useGift } from "@/services/app/state/gift";
import { useUser } from "@/services/app/state/user";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import { QuantityStepper } from "@/lib/components/quantity-stepper";
import { ArrivalCalendar } from "@/services/app/_components/arrival-calendar";
import { GiftBoxLine } from "@/services/app/_components/gift-box-line";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { CartSummary } from "./summary";
export default function Cart() {
  const me = useUser((s) => s.me.data);
  return (
    <AppScreen>
      <main className="bh-page">
        <h1>장바구니</h1>
        {me ? (
          <CartItems userId={me.id} />
        ) : (
          <Empty text="로그인하면 담아 둔 과자를 볼 수 있어요.">
            <Button asChild size="lg">
              <Link href="/login">로그인</Link>
            </Button>
          </Empty>
        )}
      </main>
      <ShopFooter />
    </AppScreen>
  );
}
function Empty({
  text,
  children,
}: {
  text: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bh-empty">
      <img src="/gift/box.webp" alt="" width={480} height={480} />
      <p>{text}</p>
      <div>{children}</div>
    </div>
  );
}
function CartItems({ userId }: { userId: string }) {
  const state = useCart((s) => ({
    cart: s.cart.load(userId),
    error: s.error,
    busy: s.isSaving,
    actions: s.actions,
  }));
  const hydrated = useHydrated();
  const cart = hydrated ? state.cart.data : null;
  if (state.cart.isError)
    return (
      <Alert tone="destructive">
        장바구니를 불러오지 못했습니다.
        <Button onClick={() => void state.actions.refresh()}>다시 시도</Button>
      </Alert>
    );
  if (!cart) return <p role="status">장바구니를 불러오는 중…</p>;
  if (!cart.items.length && !cart.boxes.length)
    return (
      <Empty text="아직 담은 과자가 없어요.">
        <Button asChild size="lg">
          <Link href="/products">과자 고르기</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/gift">선물 상자 구성하기</Link>
        </Button>
      </Empty>
    );
  const blocked =
    [...cart.items, ...cart.boxes].some((line) => !line.purchasable) ||
    Boolean(cart.arriveProblem);
  return (
    <div className="bh-cart">
      <div>
        {state.error && <Alert tone="destructive">{state.error}</Alert>}
        {cart.boxes.length > 0 && <Boxes cart={cart} busy={state.busy} />}
        {cart.items.length > 0 && (
          <ul className="bh-lines">
            {cart.items.map((item) => (
              <li key={item.skuId}>
                <Link href={`/products/${item.productId}`}>
                  {item.image && (
                    <img
                      src={item.image.thumb ?? item.image.url}
                      width={item.image.width}
                      height={item.image.height}
                      alt=""
                    />
                  )}
                </Link>
                <div>
                  <h2>
                    <Link href={`/products/${item.productId}`}>
                      {item.name}
                    </Link>
                  </h2>
                  {item.optionLabel !== "기본" && <p>{item.optionLabel}</p>}
                  <strong>
                    {item.quantity > 1 &&
                      `${item.priceLabel} × ${item.quantity}개 = `}
                    {formatMoney(item.unitPrice * item.quantity)}
                  </strong>
                  {!item.purchasable && (
                    <p className="text-destructive">
                      재고가 모자라요. 수량을 줄이거나 빼 주세요.
                    </p>
                  )}
                </div>
                <div>
                  <QuantityStepper
                    label={`${item.name} 수량`}
                    value={item.quantity}
                    max={Math.min(99, item.available)}
                    disabled={state.busy}
                    onChange={(quantity) =>
                      void state.actions.setQuantity(item.skuId, quantity)
                    }
                  />
                  <Button
                    variant="plain"
                    size="none"
                    className="bh-icon-button"
                    aria-label={`${item.name} 빼기`}
                    disabled={state.busy}
                    onClick={() =>
                      void state.actions.setQuantity(item.skuId, 0)
                    }
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Arrival cart={cart} busy={state.busy} />
      </div>
      <CartSummary cart={cart}>
        {state.busy || blocked ? (
          <Button size="lg" className="w-full" disabled>
            주문서 보기
          </Button>
        ) : (
          <Button asChild size="lg" className="w-full">
            <Link href="/checkout">주문서 보기</Link>
          </Button>
        )}
      </CartSummary>
    </div>
  );
}

function Boxes({ cart, busy }: { cart: CartView; busy: boolean }) {
  const router = useRouter();
  const removeBox = useCart((s) => s.actions).removeBox;
  const gift = useGift((s) => s.actions);
  return (
    <ul className="bh-lines">
      {cart.boxes.map((box) => (
        <li key={box.id}>
          <GiftBoxLine box={box}>
            {!box.purchasable && (
              <p className="text-destructive">
                상자에 담은 과자의 재고가 모자라요. 다시 골라 주세요.
              </p>
            )}
            <div className="bh-line-tools">
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => {
                  gift.edit(box, cart.arriveOn);
                  router.push("/gift");
                }}
              >
                구성·수량 변경
              </Button>
              <Button
                variant="plain"
                size="none"
                className="bh-icon-button"
                aria-label={`${box.name} 빼기`}
                disabled={busy}
                onClick={() => void removeBox(box.id)}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          </GiftBoxLine>
        </li>
      ))}
    </ul>
  );
}

function Arrival({ cart, busy }: { cart: CartView; busy: boolean }) {
  const [open, setOpen] = useState(false);
  const choices = useGift((s) => s.choices.load()).data;
  const actions = useCart((s) => s.actions);
  return (
    <section className="bh-arrival">
      <Button
        variant="plain"
        size="none"
        aria-expanded={open}
        disabled={!choices}
        onClick={() => setOpen(!open)}
      >
        <CalendarDays aria-hidden="true" />
        <span>
          도착일
          <strong>
            {cart.arriveOn ? formatArrival(cart.arriveOn) : "미지정"}
          </strong>
        </span>
        <em>{open ? "닫기" : cart.arriveOn ? "바꾸기" : "고르기"}</em>
      </Button>
      {cart.arriveProblem && (
        <p className="text-destructive" role="alert">
          {cart.arriveProblem}
        </p>
      )}
      {open && choices && (
        <>
          <ArrivalCalendar
            settings={choices.settings}
            today={choices.today}
            value={cart.arriveOn}
            onChange={(date) => {
              if (busy) return;
              void actions.setArrival(date);
              setOpen(false);
            }}
          />
          {cart.arriveOn && !cart.boxes.length && (
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => void actions.setArrival(null)}
            >
              날짜 지우기
            </Button>
          )}
        </>
      )}
    </section>
  );
}
