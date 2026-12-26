"use client";
import { useRef } from "react";
import { useRouter } from "next/navigation";
import { useMobile } from "@comwit/ui";
import { BOX_LIMIT, formatArrival, formatMoney } from "@/lib/commerce";
import { GiftBox } from "@/lib/components/gift-box";
import { QuantityStepper } from "@/lib/components/quantity-stepper";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { toast } from "@/lib/components/ui/toast";
import {
  maxQuantity,
  presentDraft,
  useGift,
  type DraftView,
  type GiftView,
} from "@/services/app/state/gift";
import { useUser } from "@/services/app/state/user";
import { ArrivalCalendar } from "@/services/app/_components/arrival-calendar";
import { CardField } from "./card-field";
import { PiecePicker } from "./piece-picker";

export default function GiftBuilder() {
  const choices = useGift((s) => s.choices.load());
  const draft = useGift((s) => s.draft);
  const view = choices.data && presentDraft(choices.data, draft);
  if (choices.isError)
    return (
      <main className="bh-builder">
        <Alert tone="destructive">선물 상자를 불러오지 못했어요.</Alert>
      </main>
    );
  if (choices.isLoading || !choices.data)
    return (
      <main className="bh-builder" aria-busy="true">
        <h1>선물 상자 구성하기</h1>
        <div className="bh-builder-box" role="status" aria-label="불러오는 중">
          <div className="bh-stage" data-slots={6}>
            <GiftBox cells={Array(6).fill(null)} />
          </div>
        </div>
      </main>
    );
  if (!view)
    return (
      <main className="bh-builder">
        <h1>선물 상자 구성하기</h1>
        <p>지금은 고를 수 있는 상자가 없어요.</p>
      </main>
    );
  return <Builder choices={choices.data} view={view} />;
}

function Builder({ choices, view }: { choices: GiftView; view: DraftView }) {
  const router = useRouter();
  const { isMobile } = useMobile();
  const me = useUser((s) => s.me.data);
  const { draft, busy, error, actions } = useGift((s) => ({
    draft: s.draft,
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const finish = useRef<HTMLDivElement>(null);
  const arrival = useRef<HTMLElement>(null);
  const cardShown = useRef(false);
  const left = view.box.slots - view.filled;
  const ready = view.isFull && draft.arriveOn;

  async function submit() {
    if (!ready) {
      // 처음에는 카드부터, 그다음에는 달력으로 데려간다.
      const next = cardShown.current ? arrival : finish;
      cardShown.current = true;
      next.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (!me) return router.push("/login");
    if (await actions.save()) {
      toast.success("장바구니에 선물 상자를 담았습니다.");
      router.push("/cart");
    }
  }
  const action = (
    <Button
      size="lg"
      className="w-full"
      disabled={busy || !view.isFull}
      onClick={() => void submit()}
    >
      {left
        ? `${left}칸 더 채워 주세요`
        : !draft.arriveOn
          ? "카드 문구와 도착일 선택"
          : `${draft.quantity}상자 ${formatMoney(view.total)} ${draft.id ? "변경하기" : "담기"}`}
    </Button>
  );

  return (
    <main className="bh-builder" data-mobile={isMobile || undefined}>
      <h1>선물 상자 구성하기</h1>
      <div className="bh-builder-box">
        <div className="bh-sizes" role="group" aria-label="상자 크기">
          {choices.boxes.map((box) => (
            <Button
              key={box.skuId}
              variant="plain"
              size="none"
              aria-label={box.name}
              aria-description={`상자 가격 ${formatMoney(box.price)}`}
              aria-pressed={box.skuId === view.box.skuId}
              disabled={box.available < 1}
              onClick={() => actions.chooseBox(box.skuId)}
            >
              {box.name}
              <small>{formatMoney(box.price)}</small>
            </Button>
          ))}
        </div>
        <div className="bh-stage" data-slots={view.box.slots}>
          <GiftBox cells={view.cells} onTakeOut={actions.takeOut} />
        </div>
        <p className="bh-tally" aria-live="polite">
          <span>
            {view.filled}/{view.box.slots}칸 · 과자{" "}
            {formatMoney(view.unitPrice - view.box.price)}
          </span>
          <strong>
            <small>한 상자 합계</small> {formatMoney(view.unitPrice)}
          </strong>
        </p>
        {!isMobile && action}
        {!isMobile && error && <Alert tone="destructive">{error}</Alert>}
      </div>
      <div className="bh-builder-steps">
        <PiecePicker choices={choices} view={view} quantity={draft.quantity} />
        <div ref={finish} className="bh-finish">
          <section>
            <h2>카드 문구 (선택)</h2>
            <CardField
              value={draft.message}
              phrases={choices.settings.phrases}
              onChange={(message) => actions.change({ message })}
            />
          </section>
          <section ref={arrival}>
            <h2>
              도착일
              {draft.arriveOn && <span>{formatArrival(draft.arriveOn)}</span>}
            </h2>
            <ArrivalCalendar
              settings={choices.settings}
              today={choices.today}
              value={draft.arriveOn}
              onChange={(arriveOn) => actions.change({ arriveOn })}
            />
            <p className="bh-note">
              준비 기간과 휴무일을 제외한 날짜입니다. 한 주문에는 도착일을
              하나만 지정할 수 있습니다.
            </p>
          </section>
          <section className="bh-quantity">
            <h2>상자 수량</h2>
            <QuantityStepper
              label="상자 수량"
              value={draft.quantity}
              max={maxQuantity(view, BOX_LIMIT)}
              disabled={busy}
              onChange={(quantity) => actions.change({ quantity })}
            />
          </section>
          {isMobile && error && <Alert tone="destructive">{error}</Alert>}
        </div>
      </div>
      {isMobile && <div className="shop-buy-bar">{action}</div>}
    </main>
  );
}
