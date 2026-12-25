import { readdirSync, readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";

const shop = vi.hoisted(() => ({ sample: true, mine: [] as { id: string }[] }));
vi.mock("@/lib/shop-mode", () => ({
  get sampleShop() {
    return shop.sample;
  },
}));
// 서버에서 그리는 테스트라, 브라우저가 이어받은 다음의 화면을 보려고 켜 둔다.
vi.mock("@/lib/use-hydrated", () => ({ useHydrated: () => true }));
vi.mock("@/services/app/state/coupons", () => ({
  useCoupons: (select: (state: unknown) => unknown) =>
    select({
      isSaving: false,
      actions: {},
      mine: { load: () => ({ data: shop.mine }) },
    }),
}));
import { Recover } from "@/lib/components/recover";
import { CouponTicket } from "@/services/app/_components/coupon-ticket";

beforeEach(() => Object.assign(shop, { sample: true, mine: [] }));

it("shows the fallback after the part inside fails", () => {
  const part = new Recover({ fallback: "이름만", children: "메뉴까지" });
  expect(part.render()).toBe("메뉴까지");
  part.state = Recover.getDerivedStateFromError();
  expect(part.render()).toBe("이름만");
});

it("wraps every reader of the home content so a failed request cannot take the whole screen", () => {
  const files = readdirSync("src/services/app", {
    recursive: true,
    encoding: "utf8",
  }).filter((name) => name.endsWith(".tsx"));
  const read = (name: string) =>
    readFileSync("src/services/app/" + name, "utf8");
  const readers = files.filter((name) => read(name).includes("home.suspend()"));
  expect(readers.length).toBeGreaterThan(3);
  for (const name of readers) {
    // 홈 본문은 부르는 쪽(index.tsx)이 감싼다.
    const code = read(name.replace("home/content.tsx", "home/index.tsx"));
    const boundaries = code.match(/<Suspense/g)?.length;
    expect(boundaries, name).toBeGreaterThan(0);
    expect(code.match(/<Recover/g)?.length, name).toBe(boundaries);
  }
});

const coupon = {
  id: "HELLO3000",
  name: "반가워요 쿠폰",
  benefitLabel: "3,000원",
  conditionLabel: "20,000원 이상",
  periodLabel: "상시",
  claimable: true,
  stateLabel: "쿠폰 받기",
};
const ticket = () => renderToStaticMarkup(h(CouponTicket, { coupon }));

it("remembers a sample coupon claimed in this browser even when the server drew it as unclaimed", () => {
  expect(ticket()).toContain("쿠폰 받기");
  shop.mine = [{ id: "OTHER" }];
  expect(ticket()).toContain("쿠폰 받기");
  shop.mine = [{ id: "HELLO3000" }];
  expect(ticket()).toContain("받았어요");
  expect(ticket()).toContain("disabled");
  // 실제 상점은 서버가 준 상태를 그대로 쓴다.
  shop.sample = false;
  expect(ticket()).toContain("쿠폰 받기");
});
