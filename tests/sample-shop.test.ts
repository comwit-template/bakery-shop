import { existsSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { arrivalRange, productDetailSchema } from "@/lib/commerce";
import {
  sampleCart,
  sampleCatalog,
  sampleCoupons,
  sampleData,
  sampleGift,
  sampleOrders,
} from "@/lib/sample-shop";
import { sampleContent } from "@/lib/sample-shop/content-items";
import { SETUP_PROMPT } from "@/lib/setup-prompt";
import { samplePhotos } from "../scripts/seed/catalog";

vi.mock("@/server/repository", () => ({}));

function browser(blocked = false) {
  const saved = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem(key: string, value: string) {
      if (blocked) throw new Error("storage is blocked");
      saved.set(key, value);
    },
  };
  vi.stubGlobal("window", { localStorage });
  vi.stubGlobal("localStorage", localStorage);
}
beforeEach(() => browser());
afterEach(() => vi.unstubAllGlobals());

const { products, categories, home } = sampleData;
const shelves = home.sections.flatMap((section) =>
  section.type === "products" ? [section] : [],
);

it("links every banner, section, category and swatch to something that exists", async () => {
  const links = [
    "/products",
    "/gift",
    ...categories.map((category) => "/products?category=" + category.id),
    ...products.map((product) => "/products/" + product.id),
  ];
  for (const banner of home.banners) expect(links).toContain(banner.href);
  for (const section of shelves)
    expect(section.products.length).toBeGreaterThan(0);
  for (const category of categories)
    expect(products.some((p) => p.categoryId === category.id)).toBe(true);
  for (const product of products) {
    const values = product.skus.flatMap((sku) =>
      sku.options.map((option) => option.value),
    );
    for (const { value, image } of product.detail.swatches) {
      expect(values).toContain(value);
      if (image) expect(product.images.map((i) => i.url)).toContain(image);
    }
  }
  expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
});

it("has every picture file and stays inside the limits of the admin form", () => {
  for (const file of Object.values(samplePhotos()))
    expect(existsSync(file), file).toBe(true);
  const absolute = JSON.stringify(products.map((p) => p.detail)).replaceAll(
    '"/sample/',
    '"https://assets.invalid/',
  );
  for (const detail of JSON.parse(absolute))
    expect(productDetailSchema.parse(detail)).toEqual(detail);
});

it("gives every product its pairs, facts and detail photos", async () => {
  const slugs = products.map((product) => product.slug);
  for (const product of products) {
    for (const slug of product.detail.pairs) {
      expect(slugs).toContain(slug);
      expect(slug).not.toBe(product.slug);
    }
    expect(product.detail.facts.length, product.name).toBeGreaterThan(0);
    expect(product.detail.scenes.length, product.name).toBeGreaterThan(0);
  }
  // 상자와 상자에 담을 과자는 둘 다 있거나 둘 다 없어야 한다.
  const { boxes, pieces } = await sampleGift.find();
  expect(boxes.length > 0).toBe(pieces.length > 0);
  // 사진이 있는 진열은 PC 에서 세 개씩 두 줄이다.
  for (const section of shelves)
    if (section.image) expect(section.products).toHaveLength(6);
});

const sellsBoxes = products.some((p) => p.skus.some((sku) => sku.slots));
it.skipIf(!sellsBoxes)(
  "fills a box in the browser and keeps it the same in the order",
  async () => {
    const { settings, today, boxes, pieces } = await sampleGift.find();
    const { first } = arrivalRange(settings, today)!;
    const box = {
      skuId: boxes[0].skuId,
      pieces: Array.from(
        { length: boxes[0].slots },
        (_, index) => pieces[index % 2].skuId,
      ),
      message: "고마워요",
      quantity: 2,
    };
    await expect(
      sampleCart.saveBox({ ...box, arriveOn: today }),
    ).rejects.toThrow("오늘");
    await expect(
      sampleCart.saveBox({ ...box, pieces: [], arriveOn: first }),
    ).rejects.toThrow("채워");
    await sampleCart.saveBox({ ...box, arriveOn: first });
    await expect(
      sampleCart.setQuantity(pieces[0].skuId, pieces[0].available - 3),
    ).rejects.toThrow("까지 담을 수 있어요");
    await sampleCart.setQuantity(pieces[0].skuId, 1);
    const cart = await sampleCart.find();
    expect(cart.boxes[0].unitPrice).toBe(
      box.pieces.reduce(
        (sum, id) => sum + pieces.find((piece) => piece.skuId === id)!.price,
        boxes[0].price,
      ),
    );
    const order = await sampleOrders.find(await sampleOrders.place());
    expect(order).toMatchObject({ total: cart.total, arriveOn: first });
    expect(order.boxes[0].pieces).toEqual(cart.boxes[0].pieces);
    expect(
      order.items.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      ),
    ).toBe(cart.subtotal);
    expect((await sampleCart.find()).boxes).toEqual([]);
  },
);

it.skipIf(!sellsBoxes)(
  "uses a claimed coupon on a box with the pastries inside it",
  async () => {
    const { settings, today, boxes, pieces } = await sampleGift.find();
    const coupon = sampleContent().coupons.find((item) =>
      item.productIds.includes("gift-box"),
    )!;
    await sampleCoupons.claim({ code: coupon.code.toLowerCase() });
    await expect(sampleCoupons.claim({ couponId: coupon.id })).rejects.toThrow(
      "이미 받은",
    );
    await sampleCart.setQuantity(pieces[0].skuId, 1);
    expect((await sampleCoupons.choices())[0]).toMatchObject({
      discount: 0,
      reason: "담은 상품에는 쓸 수 없어요.",
    });
    const nine = boxes.at(-1)!;
    await sampleCart.saveBox({
      skuId: nine.skuId,
      pieces: Array.from(
        { length: nine.slots },
        (_, index) => pieces[index % 3].skuId,
      ),
      message: "",
      quantity: 1,
      arriveOn: arrivalRange(settings, today)!.first,
    });
    const [choice] = await sampleCoupons.choices();
    expect(choice).toMatchObject({ discount: coupon.value, reason: null });
    const cart = await sampleCart.find();
    const order = await sampleOrders.find(await sampleOrders.place(coupon.id));
    expect(order).toMatchObject({
      total: cart.total - coupon.value,
      discount: coupon.value,
      couponName: coupon.name,
    });
    // 할인은 상자와 그 안의 과자에만 나뉜다.
    const shared = (inBox: boolean) =>
      order.items
        .filter((item) => Boolean(item.boxId) === inBox)
        .reduce((sum, item) => sum + item.discount, 0);
    expect([shared(true), shared(false)]).toEqual([coupon.value, 0]);
    expect((await sampleCoupons.mine())[0].usable).toBe(false);
  },
);

it("never writes a sample tag, a review or a made-up claim on a customer screen", () => {
  const { announcements, coupons, events, articles, notices, faqs } =
    sampleContent();
  const words = JSON.stringify([
    products,
    home,
    announcements,
    coupons,
    events,
    articles,
    notices,
    faqs,
  ]);
  expect(words).not.toMatch(
    /견본 표시|\(견본\)|무방부제|수제 1위|판매량|후기|건강에 좋|면역|다이어트|정가/,
  );
  // 낱개와 선물마다 알레르기 재료와 원산지를 적는 칸이 있다.
  for (const { name, skus, detail } of products) {
    if (skus.some((sku) => sku.slots)) continue;
    const facts = detail.facts.map((fact) => fact.name);
    expect(facts, name).toContain("알레르기 유발 재료");
    expect(facts, name).toContain("원재료와 원산지");
  }
});

it("filters by category and searches names without spaces", async () => {
  const find = async (search: string, categoryId?: string) =>
    (
      await sampleCatalog.findAll(
        { search, categoryId, status: "" },
        { page: 1, limit: 50 },
      )
    ).items;
  const [first] = products;
  expect((await find(first.name.replaceAll(" ", ""))).map((p) => p.id)).toEqual(
    [first.id],
  );
  expect(await find("", first.categoryId!)).toEqual(
    products.filter((p) => p.categoryId === first.categoryId),
  );
  expect(await sampleCatalog.find("없는 상품")).toBeNull();
});

it.each([
  ["saved", false],
  ["blocked", true],
])(
  "keeps the cart and orders in the browser when storage is %s",
  async (_name, blocked) => {
    browser(blocked);
    await sampleCart.setQuantity(products[0].skus[0].id, 2);
    const cart = await sampleCart.find();
    expect(cart.items).toMatchObject([
      { productId: products[0].id, quantity: 2, purchasable: true },
    ]);
    expect(cart.total).toBe(cart.subtotal + cart.shippingFee);
    await expect(
      sampleCart.setQuantity(products[0].skus[0].id, 1000),
    ).rejects.toThrow("까지 담을 수 있어요");

    const id = await sampleOrders.place();
    expect((await sampleCart.find()).items).toEqual([]);
    expect(await sampleOrders.find(id)).toMatchObject({
      total: cart.total,
      paymentLabel: "결제 없음",
      items: [{ name: products[0].name, quantity: 2 }],
    });
    await expect(sampleOrders.place()).rejects.toThrow("장바구니");
  },
);

it("shows the same setup message in the admin guide, README and AGENTS", () => {
  for (const file of ["README.md", "AGENTS.md"]) {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    const text = readFileSync(file, "utf8").replaceAll(/^ *> ?/gm, "");
    expect(text, file).toContain(SETUP_PROMPT);
  }
  // 작업 화면의 입력칸에 그대로 들어간다. 채울 빈칸이 줄마다 하나씩 있어야 한다.
  expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000);
  const blanks = SETUP_PROMPT.split("\n").filter((line) => line.endsWith(":"));
  expect(blanks.length).toBeGreaterThanOrEqual(5);
  expect(blanks.length).toBeLessThanOrEqual(8);
});
