import { buildMetadata } from "@/lib/seo";
import Products from "@/services/app/page/products";

export const metadata = buildMetadata({
  title: "전체 과자",
  description:
    "휘낭시에, 마들렌, 까눌레, 쿠키와 파운드, 선물 세트, 답례품을 골라 보세요.",
  path: "/products",
});

export default function Page({ searchParams }: PageProps<"/products">) {
  return <Products searchParams={searchParams} />;
}
