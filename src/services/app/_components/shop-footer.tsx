import Link from "next/link";
import { shopInfo } from "@/lib/shop-info";
import { sampleShop } from "@/lib/shop-mode";

/** 가게 정보. 내용은 `src/lib/shop-info.ts` 에서 고친다. */
export function ShopFooter() {
  return (
    <footer className="bh-footer">
      <div className="bh-wrap">
        <div>
          <strong className="bh-wordmark">{shopInfo.name}</strong>
          <nav aria-label="바로 가기">
            <Link href="/products">전체 과자</Link>
            <Link href="/gift">선물 상자</Link>
            <Link href="/account/orders">주문 내역</Link>
          </nav>
        </div>
        <p>
          {shopInfo.company} · 대표 {shopInfo.owner} · 사업자등록번호{" "}
          {shopInfo.businessNumber} · 통신판매업 {shopInfo.mailOrderNumber}
          <br />
          {[shopInfo.address, shopInfo.hours, shopInfo.phone, shopInfo.email]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {sampleShop && (
          <p>견본 상점이에요. 실제로 주문되거나 결제되지 않아요.</p>
        )}
      </div>
    </footer>
  );
}
