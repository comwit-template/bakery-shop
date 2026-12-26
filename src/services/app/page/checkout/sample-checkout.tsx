"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { useCart } from "@/services/app/state/cart";
import { useCoupons } from "@/services/app/state/coupons";
import { useCheckout } from "@/services/app/state/checkout";
import { useUser } from "@/services/app/state/user";
import { AddressSearch } from "@/lib/components/address-search";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
import { CartSummary } from "@/services/app/page/cart/summary";
import { CouponPicker, useChosenCoupon } from "./coupon-picker";
import { OrderLines } from "./order-lines";

/** 견본 상점의 주문서. 배송지 칸은 모양만 보여 주고 어디에도 저장하지 않는다. 주문은 이 브라우저에만 남긴다. */
export function SampleCheckout() {
  const router = useRouter();
  const shopper = useUser((s) => s.me.data);
  const { cart, cartActions } = useCart((s) => ({
    cart: shopper ? s.cart.load(shopper.id) : s.cart,
    cartActions: s.actions,
  }));
  const couponActions = useCoupons((s) => s.actions);
  const { actions, pending, error } = useCheckout((s) => ({
    actions: s.actions,
    pending: s.isSaving,
    error: s.error,
  }));
  const hydrated = useHydrated();
  const [couponId, setCouponId] = useState<string | null>(null);
  const coupon = useChosenCoupon(hydrated ? cart.data : null, couponId);
  if (!hydrated || !cart.data)
    return <p className="shop-loading">주문서를 여는 중…</p>;
  const lines = [...cart.data.items, ...cart.data.boxes];
  const unavailable = lines.some((line) => !line.purchasable);
  if (!lines.length)
    return (
      <main className="bh-page">
        <h1>견본 주문서</h1>
        <div className="bh-empty">
          <img src="/gift/box.webp" alt="" width={480} height={480} />
          <p>주문할 과자가 없어요.</p>
          <div>
            <Button asChild size="lg">
              <Link href="/products">과자 고르기</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  return (
    <main className="bh-page">
      <h1>견본 주문서</h1>
      <form
        className="bh-cart"
        onSubmit={async (event) => {
          event.preventDefault();
          const id = await actions.placeSample(coupon?.id ?? null);
          if (!id) return;
          router.replace("/account/orders/" + id);
          await Promise.all([cartActions.refresh(), couponActions.refresh()]);
        }}
      >
        <div>
          <OrderLines cart={cart.data} />
          <AddressFields />
        </div>
        <CartSummary
          cart={cart.data}
          coupon={coupon}
          picker={
            <CouponPicker
              cart={cart.data}
              selected={coupon?.id ?? null}
              onChange={(choice) => setCouponId(choice?.id ?? null)}
            />
          }
        >
          {error && <Alert tone="destructive">{error}</Alert>}
          {(cart.data.arriveProblem || unavailable) && (
            <Alert tone="destructive">
              {cart.data.arriveProblem || "재고가 부족한 상품이 있습니다."}{" "}
              <Link className="underline" href="/cart">
                장바구니에서 변경하기
              </Link>
            </Alert>
          )}
          <p className="bh-note" id="sample-order-notice">
            실제 주문 접수, 결제, 배송은 없습니다. 배송지를 제외한 주문 내역만
            이 브라우저에 저장합니다.
          </p>
          <Button
            aria-describedby="sample-order-notice"
            type="submit"
            size="lg"
            className="w-full"
            disabled={
              pending || Boolean(cart.data.arriveProblem) || unavailable
            }
          >
            {pending ? "저장 중…" : "견본 주문 저장하기"}
          </Button>
        </CartSummary>
      </form>
    </main>
  );
}

function AddressFields() {
  const [place, setPlace] = useState({ postalCode: "", address: "" });
  const detail = useRef<HTMLInputElement>(null);
  return (
    <section className="bh-fields">
      <h2>받는 분 (입력 생략 가능)</h2>
      <p className="bh-note">실제 이름이나 연락처, 주소는 입력하지 마세요.</p>
      <TextField label="이름">
        <Input name="name" autoComplete="off" placeholder="홍길동" />
      </TextField>
      <TextField label="연락처">
        <Input
          name="phone"
          inputMode="tel"
          autoComplete="off"
          placeholder="010-0000-0000"
        />
      </TextField>
      <div className="flex items-end gap-2">
        <TextField label="우편번호" className="flex-1">
          <Input
            name="postalCode"
            inputMode="numeric"
            autoComplete="off"
            maxLength={5}
            placeholder="00000"
            value={place.postalCode}
            onChange={(event) =>
              setPlace({ ...place, postalCode: event.target.value })
            }
          />
        </TextField>
        <AddressSearch
          onSelect={(value) => {
            setPlace(value);
            // 창이 닫히며 초점을 되돌린 다음에 상세 주소로 옮긴다.
            window.setTimeout(() => detail.current?.focus(), 300);
          }}
        />
      </div>
      <TextField label="주소">
        <Input
          name="address"
          autoComplete="off"
          placeholder="도로명 주소"
          value={place.address}
          onChange={(event) =>
            setPlace({ ...place, address: event.target.value })
          }
        />
      </TextField>
      <TextField label="상세 주소">
        <Input ref={detail} name="detail" placeholder="동·호수, 층" />
      </TextField>
    </section>
  );
}
