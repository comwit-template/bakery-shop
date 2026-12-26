import { createElement as h, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { product } from "@/stories/fixtures";
import { AppLayoutClient } from "@/services/app/page/layout/client";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import DetailLayout from "@/app/(app)/(detail)/layout";
import EntryLayout from "@/app/(app)/(entry)/layout";
import CheckoutLayout from "@/app/(app)/checkout/layout";
import { DetailScreen } from "@/lib/components/ui/app-screen";
import ProductDetail from "@/services/app/page/product-detail";

const viewport = vi.hoisted(() => ({ isMobile: true, detected: true }));
vi.mock("@comwit/ui", async (load) => ({
  ...(await load<typeof import("@comwit/ui")>()),
  useMobile: () => viewport,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ back() {}, replace() {} }),
  usePathname: () => "/products",
  useSelectedLayoutSegments: () => ["(top-level)", "products"],
}));
vi.mock("@ssgoi/react", () => ({
  Ssgoi: ({ children }: { children: ReactNode }) => children,
  SsgoiPageBoundary: "div",
}));
vi.mock("@/services/app/state/user", () => ({
  useUser: Object.assign(() => null, { hydrate() {} }),
}));
vi.mock("@/services/app/state/reviews", () => ({
  useReviews: () => ({ summary: { data: null }, list: {} }),
}));
vi.mock("@/services/app/state/cart", () => ({ useCart: () => ({}) }));
vi.mock("@/services/app/state/catalog", () => ({
  useCatalog: () => ({
    data: {
      name: "Store",
      categories: [],
      announcements: [{ text: "무료 배송", href: "" }],
      menus: { events: true },
    },
    detail: { data: product },
  }),
}));
vi.mock("@/services/app/state/gift", () => ({
  useGift: () => ({ choices: {}, actions: {} }),
}));

function renderGroup(
  Layout: (props: { children: ReactNode }) => ReactNode,
  children: ReactNode,
) {
  return renderToStaticMarkup(
    h(AppLayoutClient, {
      initialUser: null,
      children: h(Layout, { children }),
    }),
  );
}

function detail() {
  return renderGroup(
    DetailLayout,
    h(DetailScreen, {
      fallback: "/products",
      title: "상품",
      className: "shop-product-screen",
      children: h(ProductDetail, { productId: product.id }),
    }),
  );
}

it("moves the store header with the tab group and leaves a single reveal bar on details", () => {
  viewport.isMobile = true;
  const tabs = renderGroup(TopLevelLayout, "list");
  expect(tabs).not.toContain('data-slot="app-shell-top"');
  // 띠 안내는 머리글과 함께 움직이고, 내용이 없는 메뉴는 나오지 않는다.
  expect(tabs).toMatch(
    /tab-shell-top.*bh-notice-bar.*bh-header.*tab-shell-pages.*bottom-nav/,
  );
  for (const html of [
    detail(),
    renderGroup(EntryLayout, "login"),
    renderGroup(CheckoutLayout, "order"),
  ]) {
    expect(html).not.toContain("bh-header");
    expect(html).not.toContain('data-slot="bottom-nav"');
  }
  const html = detail();
  expect(html.match(/data-slot="app-bar"/g)).toHaveLength(1);
  expect(html).toContain('data-behavior="reveal"');
  // 구매 바는 상세 본문의 맨 끝에 있어야 화면 아래에 붙는다.
  expect(html).toMatch(/<div class="shop-buy-bar">.*?<\/div><\/main>/);
  expect(html).toContain("29,000원 수량 선택");
});

it("keeps desktop navigation and inline purchase options without mobile controls", () => {
  viewport.isMobile = false;
  const html = detail();
  expect(html).toContain('aria-label="쇼핑 메뉴"');
  expect(html).toContain('href="/events"');
  expect(html).not.toContain('href="/magazine"');
  expect(html).toContain('class="bh-options"');
  expect(html).not.toContain('class="shop-buy-bar"');
  expect(html).not.toContain('data-slot="app-bar"');
  expect(renderGroup(TopLevelLayout, "products")).not.toContain(
    'data-slot="bottom-nav"',
  );
});
