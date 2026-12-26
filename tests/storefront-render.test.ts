import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import type { StorefrontView } from "@/lib/storefront";
import { sampleData, sampleGift } from "@/lib/sample-shop";

const empty: StorefrontView = {
  name: "Shop",
  banners: [],
  sections: [],
  categories: [],
  announcements: [],
  menus: {
    events: false,
    articles: false,
    notices: false,
    faqs: false,
    coupons: false,
  },
};
const state = vi.hoisted(() => ({
  sample: true,
  home: null as unknown,
  gift: null as unknown,
}));
const show = (home: Partial<StorefrontView>) => {
  state.home = { ...empty, ...home };
};
vi.mock("@/lib/shop-mode", () => ({
  get sampleShop() {
    return state.sample;
  },
}));
vi.mock("@/services/app/state/catalog", () => ({
  useCatalog: (select: (state: unknown) => unknown) => {
    const home = { data: state.home };
    return select({
      home: { ...home, suspend: () => home, load: () => home },
    });
  },
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({}),
}));
vi.mock("@/services/app/state/cart", () => ({
  useCart: () => ({ cart: { data: null }, actions: {}, busy: false }),
}));
vi.mock("@/services/app/state/gift", () => ({
  useGift: () => ({ choices: { data: state.gift }, actions: {} }),
}));
vi.mock("@/services/app/state/user", () => ({ useUser: () => null }));
import { HomeContent } from "@/services/app/page/home/content";
import { ShopHeader } from "@/services/app/page/layout/shop-header";

beforeEach(() => {
  state.sample = true;
  show({});
});
const home = () => renderToStaticMarkup(createElement(HomeContent));
const header = () => renderToStaticMarkup(createElement(ShopHeader));

it("puts administrator banners before the real shopping content and omits the banner container when absent", () => {
  const banner = {
    image: { url: "/test-banner.webp", width: 1200, height: 600 },
    alt: "Registered banner",
    href: "/products",
    enabled: true,
  };
  const categories = [
    {
      id: "category",
      name: "Registered category",
      slug: "category",
      image: null,
    },
  ];
  show({
    banners: [banner],
    categories,
    sections: [{ type: "banners" }, { type: "categories" }],
  });
  const html = home();
  expect(html.indexOf('aria-label="스토어 배너"')).toBeLessThan(
    html.indexOf('aria-label="상품 카테고리"'),
  );
  expect(html).toContain('alt="Registered banner"');
  expect(html).toContain('href="/products"');
  show({
    banners: [{ ...banner, title: "Winter" }],
    sections: [{ type: "banners" }],
  });
  expect(home()).toContain("<strong>Winter</strong>");
  show({ categories, sections: [{ type: "categories" }] });
  expect(home()).not.toContain("bh-banner");
});

it("draws the sample home in today's order with events and the magazine below it", async () => {
  state.home = sampleData.home;
  state.gift = await sampleGift.find();
  const html = home();
  const order = [
    "스토어 배너",
    "상품 카테고리",
    ">하나씩 담는 구움과자<",
    ">한 칸씩 골라 담아요<",
    ">새해 인사는 달콤하게<",
    ">차 한 잔 곁에 두는 과자<",
    ">고마운 분이 많을 때<",
    ">지금 하는 이벤트<",
    ">읽을거리<",
    "견본 주문은",
  ].map((text) => html.indexOf(text));
  expect(html).toContain("선물 상자 구성하기");
  expect(html).toContain("상자 가격에 고른 과자 가격을 더합니다.");
  expect(html).not.toContain("000-00-00000");
  expect(order).not.toContain(-1);
  expect(order).toEqual([...order].sort((a, b) => a - b));
  expect(html).not.toContain(">드신 분들의 이야기<");
});

it("leaves no strip, menu, section or footer link when a shop has no content", () => {
  const nothing = home() + header();
  for (const text of [
    "bh-notice-bar",
    "/events",
    "/magazine",
    "/notices",
    "/faq",
  ])
    expect(nothing).not.toContain(text);
  expect(nothing).toContain("전체 과자");

  show({
    announcements: [{ text: "무료배송", href: "" }],
    menus: { ...empty.menus, events: true },
  });
  const html = home() + header();
  expect(html).toContain("무료배송");
  expect(html).toContain('href="/events"');
  expect(html).not.toContain('href="/magazine"');
});

it("retains the business details for a live shop", () => {
  state.sample = false;
  expect(home()).toContain("사업자등록번호");
  expect(home()).not.toContain("견본 주문은");
});
