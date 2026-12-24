import { existsSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { arrivalRange, productDetailSchema } from "@/lib/commerce";
import {
  sampleCart,
  sampleCatalog,
  sampleData,
  sampleGift,
  sampleOrders,
} from "@/lib/sample-shop";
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

it("links every banner, section, category and swatch to something that exists", async () => {
  const links = [
    "/products",
    "/gift",
    ...categories.map((category) => "/products?category=" + category.id),
    ...products.map((product) => "/products/" + product.id),
  ];
  for (const banner of home.banners) expect(links).toContain(banner.href);
  for (const section of home.collections)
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

it("gives every pastry its pairs, facts and a box picture", async () => {
  const slugs = products.map((product) => product.slug);
  for (const product of products) {
    for (const slug of product.detail.pairs) {
      expect(slugs).toContain(slug);
      expect(slug).not.toBe(product.slug);
    }
    if (product.skus[0].slots) continue;
    const names = product.detail.facts.map((fact) => fact.name);
    expect(names, product.name).toEqual(
      expect.arrayContaining([
        "맛",
        "중량",
        "보관 방법",
        "소비기한",
        "알레르기 유발 재료",
      ]),
    );
    expect(product.detail.scenes.length).toBeGreaterThan(1);
  }
  const { boxes, pieces } = await sampleGift.find();
  expect(boxes.map((box) => box.slots)).toEqual([4, 6, 9]);
  // 사진이 있는 진열은 PC 에서 세 개씩 두 줄이다.
  for (const section of home.collections)
    if (section.image) expect(section.products).toHaveLength(6);
  expect(pieces).toHaveLength(16);
});

it("fills a box in the browser and keeps it the same in the order", async () => {
  const { settings, today, boxes, pieces } = await sampleGift.find();
  const { first } = arrivalRange(settings, today)!;
  const box = {
    skuId: boxes[0].skuId,
    pieces: [0, 1, 0, 1].map((index) => pieces[index].skuId),
    message: "고마워요",
    quantity: 2,
  };
  await expect(sampleCart.saveBox({ ...box, arriveOn: today })).rejects.toThrow(
    "오늘",
  );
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
    boxes[0].price + (pieces[0].price + pieces[1].price) * 2,
  );
  const order = await sampleOrders.find(await sampleOrders.place());
  expect(order).toMatchObject({ total: cart.total, arriveOn: first });
  expect(order.boxes[0].pieces).toEqual(cart.boxes[0].pieces);
  expect(
    order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
  ).toBe(cart.subtotal);
  expect((await sampleCart.find()).boxes).toEqual([]);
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
    const text = readFileSync(file, "utf8").replaceAll(/\n\s*>? ?/g, " ");
    expect(text, file).toContain(SETUP_PROMPT);
  }
});
