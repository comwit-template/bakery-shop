"use client";
import { formatArrival, formatMoney, type CartView } from "@/lib/commerce";
import { GiftBoxLine } from "@/services/app/_components/gift-box-line";

/** 주문서의 상자, 상품, 받을 날. 실제 주문서와 견본 주문서가 함께 쓴다. */
export function OrderLines({
  cart,
}: {
  cart: Pick<CartView, "items" | "boxes" | "arriveOn">;
}) {
  return (
    <>
      <ul className="bh-lines">
        {cart.boxes.map((box) => (
          <li key={box.id}>
            <GiftBoxLine box={box} />
          </li>
        ))}
        {cart.items.map((line) => (
          <li key={line.skuId}>
            {line.image && (
              <img
                src={line.image.thumb ?? line.image.url}
                width={line.image.width}
                height={line.image.height}
                alt=""
              />
            )}
            <div>
              <h2>{line.name}</h2>
              <p>
                {line.optionLabel !== "기본" && `${line.optionLabel} · `}
                {line.quantity}개
              </p>
            </div>
            <strong>{formatMoney(line.unitPrice * line.quantity)}</strong>
          </li>
        ))}
      </ul>
      <p className="bh-arrive-line">
        <span>받을 날</span>
        <strong>
          {cart.arriveOn
            ? formatArrival(cart.arriveOn)
            : "준비되는 대로 보내 드려요"}
        </strong>
      </p>
    </>
  );
}
