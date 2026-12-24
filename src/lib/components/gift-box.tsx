"use client";
import { X } from "lucide-react";
import { boxColumns, type GiftPieceView } from "@/lib/commerce";
import { Button } from "@/lib/components/ui/button";

/**
 * 선물 상자 그림. 고르는 화면, 장바구니, 주문서, 주문 내역, 관리자 주문이 모두 이것으로 그려서 같은 모양으로 보인다.
 * `onTakeOut` 을 주면 칸을 눌러 과자를 뺄 수 있다.
 */
export function GiftBox({
  cells,
  onTakeOut,
}: {
  cells: (GiftPieceView | null)[];
  onTakeOut?(index: number): void;
}) {
  return (
    <ol
      className="gift-box"
      style={{
        gridTemplateColumns: `repeat(${boxColumns(cells.length)}, minmax(0, 1fr))`,
      }}
    >
      {cells.map((cell, index) => (
        // 칸은 자리로 구별한다. 같은 과자가 여러 칸에 들어간다.
        <li key={index} data-filled={cell ? true : undefined}>
          {cell?.image && (
            <img
              key={cell.skuId}
              src={cell.image.thumb ?? cell.image.url}
              width={cell.image.width}
              height={cell.image.height}
              alt={cell.name}
            />
          )}
          {cell && !cell.image && <span>{cell.name}</span>}
          {cell && onTakeOut && (
            <Button
              variant="plain"
              size="none"
              aria-label={`${index + 1}번 칸의 ${cell.name} 빼기`}
              onClick={() => onTakeOut(index)}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </li>
      ))}
    </ol>
  );
}
