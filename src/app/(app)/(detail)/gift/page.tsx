import { DetailScreen } from "@/lib/components/ui/app-screen";
import { buildMetadata } from "@/lib/seo";
import { storefrontText } from "@/lib/ui-text";
import GiftBuilder from "@/services/app/page/gift";

export const metadata = buildMetadata({
  title: storefrontText.pages.gift,
  description:
    "4구, 6구, 9구 상자에 좋아하는 구움과자를 한 칸씩 채우고 카드와 도착일을 골라요.",
  path: "/gift",
});

export default function Page() {
  return (
    <DetailScreen
      fallback="/"
      // 상자 그림이 막대 바로 아래에 붙어 있어 막대를 숨기지 않는다.
      appBarBehavior="pinned"
      title={storefrontText.pages.gift}
      className="shop-product-screen"
    >
      <GiftBuilder />
    </DetailScreen>
  );
}
