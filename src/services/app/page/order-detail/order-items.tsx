"use client";
import { formatMoney, type OrderView } from "@/lib/commerce";
import { GiftBoxLine } from "@/services/app/_components/gift-box-line";
import { useReviews } from "@/services/app/state/reviews";
import { ReviewForm } from "./review-form";

/** 산 상자와 상품. 보낸 뒤에는 여기서 리뷰를 쓴다. */
export function OrderItems({ order }: { order: OrderView }) {
  const reviews = useReviews((s) => s.order.load(order.id)).data;
  const reviewOf = (item: OrderView["items"][number]) => {
    const review = reviews.find((entry) => entry.orderItemId === item.id);
    return review && <ReviewForm name={item.name} review={review} />;
  };
  return (
    <ul className="bh-lines">
      {order.boxes.map((box) => (
        <li key={box.id}>
          <GiftBoxLine box={box}>
            {/* 상자는 담은 과자마다 리뷰를 쓴다. */}
            <ul className="bh-box-reviews">
              {order.items
                .filter(
                  (item) => item.boxId === box.id && item.skuId !== box.skuId,
                )
                .map((item) => (
                  <li key={item.id}>{reviewOf(item)}</li>
                ))}
            </ul>
          </GiftBoxLine>
        </li>
      ))}
      {/* 상자에 들어간 줄은 상자 그림으로 보여 주므로 낱개만 따로 적는다. */}
      {order.items
        .filter((item) => !item.boxId)
        .map((item) => (
          <li key={item.id}>
            {item.image && (
              <img
                src={item.image.thumb ?? item.image.url}
                width={item.image.width}
                height={item.image.height}
                alt=""
              />
            )}
            <div>
              <h2>{item.name}</h2>
              <p>
                {item.optionLabel !== "기본" && `${item.optionLabel} · `}
                {item.quantity}개
              </p>
              <strong>{formatMoney(item.unitPrice * item.quantity)}</strong>
            </div>
            <div>{reviewOf(item)}</div>
          </li>
        ))}
    </ul>
  );
}
