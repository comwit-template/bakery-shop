import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { eq } from "drizzle-orm";
import { v7 as uuid } from "uuid";
import type { Database } from "@/server/db";
import * as schema from "@/server/db/schema";
import {
  checkoutSchema,
  emptyProductDetail,
  type CartBoxInput,
  type CheckoutInput,
  type GiftSettings,
} from "@/lib/commerce";
import type { TossPayment } from "@/server/payments";

const context = vi.hoisted(() => ({ db: null as Database | null }));
const customer = vi.hoisted(() => ({
  id: crypto.randomUUID() as string,
  email: "customer@example.test",
}));
vi.mock("@/server/db", () => ({ getDb: async () => context.db! }));
vi.mock("@/server/config", () => ({
  config: {
    SHOP_NAME: "Test shop",
    SHOP_SHIPPING_FEE: "3000",
    SHOP_FREE_SHIPPING_THRESHOLD: "50000",
    STOCK_RESERVATION_MINUTES: "30",
    PAYMENT_MODE: "test",
    TOSS_CLIENT_KEY: "test_gck_fixture_only",
    TOSS_SECRET_KEY: "test_gsk_fixture_only",
    TOSS_MID: "test-merchant",
    APP_URL: "http://localhost:3000",
    COMWIT_STORAGE_PUBLIC_BASE_URL: "https://assets.invalid",
  },
}));
vi.mock("@/server/auth", () => ({
  requireCustomer: async () => customer,
  requireAdmin: async () => ({ id: "admin" }),
}));
vi.mock("@/lib/utils", async (original) => ({
  ...(await original<typeof import("@/lib/utils")>()),
  createAction: (fn: unknown) => fn,
}));
import { find as findCart } from "@/services/app/api/cart/actions/find";
import { saveBox } from "@/services/app/api/cart/actions/save-box";
import { removeBox } from "@/services/app/api/cart/actions/remove-box";
import { setArrival } from "@/services/app/api/cart/actions/set-arrival";
import { prepare } from "@/services/app/api/checkout/actions/prepare";
import { find as findOrder } from "@/services/app/api/orders/actions/find";
import { find as findChoices } from "@/services/app/api/gift/actions/find";
import { find as findAdminOrder } from "@/services/admin/api/orders/actions/find";
import { save as saveSettings } from "@/services/admin/api/gift/actions/save";
import * as cart from "@/server/repository/cart";
import * as catalog from "@/server/repository/catalog";
import * as gift from "@/server/repository/gift";
import * as orders from "@/server/repository/orders";
import * as payments from "@/server/repository/payments";
import { presentOrderDetail } from "@/server/commerce/presenters";
import { toss } from "@/server/payments";

const settings: GiftSettings = {
  closedWeekdays: [0],
  closedDates: ["2027-01-01"],
  prepDays: 2,
  maxDays: 30,
  phrases: [],
};
const arriveOn = "2026-12-29";
const address = {
  name: "Test customer",
  phone: "01000000000",
  postalCode: "12345",
  address: "Test address",
  detail: "101",
  memo: "",
};
let directory: string;
let client: Client;
/** 상자 4구 2,500원 / 버터 2,800원(재고 10) / 꿀 2,700원(재고 5) / 파운드(상자에 못 담음) */
let box4: string;
let box6: string;
let butter: string;
let honey: string;
let pound: string;

async function product(
  slug: string,
  boxable: boolean,
  skus: { price: number; slots?: number; stock: number }[],
) {
  const boxImage = {
    url: `https://assets.invalid/products/${slug}.webp`,
    width: 480,
    height: 480,
  };
  if (boxable)
    await context.db!.insert(schema.mediaAssets).values({
      id: uuid(),
      storageKey: `products/${slug}.webp`,
      status: "ready",
      image: JSON.stringify(boxImage),
      ownerId: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  const id = await catalog.save(
    {
      name: slug,
      slug,
      categoryId: null,
      description: "",
      status: "active",
      images: [],
      detail: emptyProductDetail(),
      boxImage: boxable ? boxImage : null,
      skus: skus.map(({ price, slots = 0 }, index) => ({
        code: `${slug}-${index}`,
        options: slots ? [{ name: "크기", value: `${slots}구` }] : [],
        price,
        slots,
        active: true,
      })),
    },
    "admin",
  );
  const saved = await catalog.findById(id);
  for (const [index, sku] of saved.skus.entries())
    await catalog.adjustStock(
      {
        skuId: sku.id,
        quantity: skus[index].stock,
        reason: "초기 입고",
        requestKey: uuid(),
      },
      "admin",
    );
  return saved.skus.map((sku) => sku.id);
}
const stock = async (id: string) => {
  const [{ onHand, reserved }] = await context
    .db!.select()
    .from(schema.skus)
    .where(eq(schema.skus.id, id));
  return { onHand, reserved };
};
const box = (change: Partial<CartBoxInput> = {}): CartBoxInput => ({
  skuId: box4,
  pieces: [butter, honey, butter, honey],
  message: "고마워요",
  quantity: 1,
  arriveOn,
  ...change,
});
const checkout = (change: Partial<CheckoutInput> = {}): CheckoutInput => {
  const { arriveOn: _date, ...rest } = box();
  return {
    items: [],
    boxes: [rest],
    arriveOn,
    address,
    requestKey: uuid(),
    ...change,
  };
};
async function pay(input: CheckoutInput) {
  const order = await orders.create(input, customer);
  const data: TossPayment = {
    paymentKey: `payment-${order.id}`,
    orderId: order.number,
    mId: "test-merchant",
    currency: "KRW",
    status: "DONE",
    totalAmount: order.total,
    balanceAmount: order.total,
    method: "카드",
    approvedAt: new Date().toISOString(),
    receipt: null,
    cancels: [],
  };
  const confirm = vi.spyOn(toss, "confirm").mockResolvedValue(data);
  vi.spyOn(toss, "find").mockImplementation(async () => data);
  await payments.confirm(
    { orderId: order.number, paymentKey: data.paymentKey, amount: order.total },
    customer.id,
  );
  return { order, data, confirm };
}

beforeEach(async () => {
  // 목요일 밤 11시 30분(한국). 세계 표준시로는 아직 오후다.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime("2026-12-24T14:30:00Z");
  directory = mkdtempSync(join(tmpdir(), "gift-box-test-"));
  client = createClient({ url: `file:${join(directory, "test.db")}` });
  const db = drizzle(client, { schema });
  context.db = db as unknown as Database;
  await migrate(db, { migrationsFolder: "migrations" });
  await db.insert(schema.appAuthUser).values({
    ...customer,
    name: "Test",
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  await gift.save(settings);
  [box4, box6] = await product("gift-box", false, [
    { price: 2500, slots: 4, stock: 5 },
    { price: 3000, slots: 6, stock: 5 },
  ]);
  [butter] = await product("butter", true, [{ price: 2800, stock: 10 }]);
  [honey] = await product("honey", true, [{ price: 2700, stock: 5 }]);
  [pound] = await product("pound", false, [{ price: 19000, stock: 3 }]);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  client.close();
  rmSync(directory, { recursive: true, force: true });
});

describe("gift box in the cart", () => {
  it("prices the box from the stored prices and keeps the slot order", async () => {
    await cart.saveBox(customer.id, box({ quantity: 2 }));
    await cart.setQuantity(customer.id, butter, 3);
    const view = await cart.find(customer.id);
    expect(view.boxes[0].unitPrice).toBe(2500 + 2800 * 2 + 2700 * 2);
    expect(view.boxes[0].pieces.map((piece) => piece.sku.id)).toEqual([
      butter,
      honey,
      butter,
      honey,
    ]);
    expect(view.subtotal).toBe(13500 * 2 + 2800 * 3);
    expect(view.total).toBe(view.subtotal + 3000);
    expect(view.arriveOn).toBe(arriveOn);
    // 상자 두 개가 네 개를 쓰므로 낱개로는 여섯 개까지다.
    expect(view.items[0].available).toBe(6);
    expect(view.boxes[0].purchasable).toBe(true);
  });
  it("edits and removes a box, and keeps one arrival date for the delivery", async () => {
    await cart.saveBox(customer.id, box());
    const [{ id }] = (await cart.find(customer.id)).boxes;
    await cart.saveBox(
      customer.id,
      box({ id, message: "축하해요", arriveOn: "2026-12-30" }),
    );
    const edited = await cart.find(customer.id);
    expect(edited.boxes).toHaveLength(1);
    expect(edited.boxes[0].message).toBe("축하해요");
    expect(edited.arriveOn).toBe("2026-12-30");
    await expect(cart.setArrival(customer.id, null)).rejects.toThrow("도착일");
    await expect(
      cart.saveBox(customer.id, box({ id: uuid() })),
    ).rejects.toThrow("찾을 수 없어요");
    await cart.removeBox(customer.id, id);
    await cart.setArrival(customer.id, null);
    expect(await cart.find(customer.id)).toMatchObject({
      boxes: [],
      arriveOn: null,
      total: 0,
    });
  });
  it("refuses more than the stock left after loose items and other boxes", async () => {
    await cart.setQuantity(customer.id, honey, 2);
    // 꿀 마들렌 재고 5개 가운데 2개는 낱개로 담았다.
    await cart.saveBox(customer.id, box());
    await expect(cart.saveBox(customer.id, box())).rejects.toThrow("재고");
    await expect(cart.setQuantity(customer.id, honey, 4)).rejects.toThrow(
      "재고",
    );
    await cart.setQuantity(customer.id, honey, 3);
    expect((await cart.find(customer.id)).boxes).toHaveLength(1);
  });
  it.each([
    ["an unfilled box", () => box({ pieces: [butter, honey] }), "모두 채워"],
    ["an overfilled box", () => box({ pieces: Array(5).fill(butter) }), "모두"],
    [
      "a product that does not fit",
      () => box({ pieces: [butter, butter, butter, pound] }),
      "담을 수 없어요",
    ],
    [
      "a box inside a box",
      () => box({ pieces: [butter, butter, butter, box6] }),
      "담을 수 없어요",
    ],
    ["a pastry as the box", () => box({ skuId: butter }), "선물 상자"],
    ["an unknown pastry", () => box({ pieces: Array(4).fill(uuid()) }), "판매"],
    ["yesterday", () => box({ arriveOn: "2026-12-23" }), "지난 날짜"],
    ["preparation days", () => box({ arriveOn: "2026-12-26" }), "모자라요"],
    ["a closed day", () => box({ arriveOn: "2027-01-01" }), "쉬는 날"],
  ])("refuses %s", async (_name, input, reason) => {
    await expect(cart.saveBox(customer.id, input())).rejects.toThrow(reason);
    expect((await cart.find(customer.id)).boxes).toEqual([]);
  });
  it("does not sell an empty box on its own", async () => {
    await expect(cart.setQuantity(customer.id, box4, 1)).rejects.toThrow(
      "채워서",
    );
    await expect(
      orders.create(
        checkout({ boxes: [], items: [{ skuId: box4, quantity: 1 }] }),
        customer,
      ),
    ).rejects.toThrow("채워서");
  });
  it("warns when the shop later closes the chosen day", async () => {
    await cart.saveBox(customer.id, box());
    await gift.save({ ...settings, closedDates: [arriveOn] });
    expect((await cart.find(customer.id)).arriveProblem).toContain("쉬는 날");
  });
});

describe("gift box order", () => {
  it("charges the stored total and shows the same box in the order", async () => {
    const input = checkout({
      items: [{ skuId: butter, quantity: 1 }],
      expectedTotal: 13500 + 2800 + 3000,
    });
    const order = await orders.create(input, customer);
    expect(order.total).toBe(19300);
    const detail = await orders.findById(order.id, customer.id);
    expect(detail.payment!.amount).toBe(19300);
    // 줄마다 더한 값이 상품 금액과 같아야 부분 환불도 맞는다.
    expect(
      detail.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    ).toBe(detail.subtotal);
    // 그 뒤에 이름이나 가격이 바뀌어도 주문은 그대로다.
    const view = presentOrderDetail(detail, true);
    expect(view.arriveOn).toBe(arriveOn);
    expect(view.boxes).toMatchObject([
      {
        name: "4구 상자",
        slots: 4,
        message: "고마워요",
        quantity: 1,
        unitPrice: 13500,
        pieces: ["butter", "honey", "butter", "honey"].map((name) => ({
          name,
          image: { url: `https://assets.invalid/products/${name}.webp` },
        })),
      },
    ]);
    expect(view.items.filter((i) => i.boxId === view.boxes[0].id)).toHaveLength(
      3,
    );
  });
  it.each([
    ["a lower price", 13500 + 2999],
    ["the box without the packaging", 11000 + 3000],
  ])("refuses %s sent by the browser", async (_name, expectedTotal) => {
    await expect(
      orders.create(checkout({ expectedTotal }), customer),
    ).rejects.toThrow("금액");
    expect(await stock(butter)).toEqual({ onHand: 10, reserved: 0 });
  });
  it("holds, sells and returns every pastry in the box", async () => {
    const { arriveOn: _date, ...two } = box({ quantity: 2 });
    const { order, data, confirm } = await pay(
      checkout({ boxes: [two], items: [{ skuId: butter, quantity: 3 }] }),
    );
    expect(confirm).toHaveBeenCalledOnce();
    expect(order.total).toBe(27000 + 8400 + 3000);
    expect(await stock(butter)).toEqual({ onHand: 3, reserved: 0 });
    expect(await stock(honey)).toEqual({ onHand: 1, reserved: 0 });
    expect(await stock(box4)).toEqual({ onHand: 3, reserved: 0 });

    vi.spyOn(toss, "cancel").mockImplementation(
      async (_key, amount, reason) => {
        data.balanceAmount -= amount;
        data.status = "PARTIAL_CANCELED";
        data.cancels!.push({
          transactionKey: uuid(),
          cancelReason: reason,
          cancelAmount: amount,
          cancelStatus: "DONE",
          canceledAt: new Date().toISOString(),
        });
        return structuredClone(data);
      },
    );
    const detail = await orders.findById(order.id);
    await payments.requestRefund(
      {
        orderId: order.id,
        requestKey: uuid(),
        // 상자 하나만 되돌린다.
        items: detail.items
          .filter((item) => item.boxId)
          .map((item) => ({
            orderItemId: item.id,
            quantity: item.quantity / 2,
          })),
        refundShipping: false,
        restock: true,
        reason: "상자 하나 반품",
      },
      "admin",
    );
    expect((await orders.findById(order.id)).payment!.refundedAmount).toBe(
      13500,
    );
    expect(await stock(butter)).toEqual({ onHand: 5, reserved: 0 });
    expect(await stock(honey)).toEqual({ onHand: 3, reserved: 0 });
    expect(await stock(box4)).toEqual({ onHand: 4, reserved: 0 });
  });
  it("takes only the paid boxes and loose pastries out of the cart", async () => {
    await cart.saveBox(customer.id, box({ quantity: 2 }));
    await cart.saveBox(
      customer.id,
      box({ pieces: Array(4).fill(butter), message: "" }),
    );
    await cart.setQuantity(customer.id, butter, 2);
    const { arriveOn: _date, ...paid } = box();
    await pay(
      checkout({ boxes: [paid], items: [{ skuId: butter, quantity: 1 }] }),
    );
    // 상자 안의 버터는 낱개로 담은 버터에서 빼지 않는다.
    const left = await cart.find(customer.id);
    expect(left.items.map((line) => line.item.quantity)).toEqual([1]);
    expect(left.boxes.map((line) => [line.message, line.quantity])).toEqual([
      ["고마워요", 1],
      ["", 1],
    ]);
    expect(left.arriveOn).toBe(arriveOn);
  });
  it("empties the cart and its arrival date when everything was paid", async () => {
    await cart.saveBox(customer.id, box());
    await pay(checkout());
    expect(await cart.find(customer.id)).toMatchObject({
      items: [],
      boxes: [],
      arriveOn: null,
    });
  });
  it("gives the stock back when the order is cancelled", async () => {
    const order = await orders.create(checkout(), customer);
    expect(await stock(honey)).toEqual({ onHand: 5, reserved: 2 });
    await orders.cancelUnpaid(order.id, customer.id, customer.id);
    expect(await stock(honey)).toEqual({ onHand: 5, reserved: 0 });
    expect(await stock(box4)).toEqual({ onHand: 5, reserved: 0 });
  });
  it("counts loose items and boxes together against the stock", async () => {
    await expect(
      orders.create(
        checkout({ items: [{ skuId: honey, quantity: 4 }] }),
        customer,
      ),
    ).rejects.toThrow("재고");
    const [first, second] = await Promise.allSettled([
      orders.create(
        checkout({ items: [{ skuId: honey, quantity: 1 }] }),
        customer,
      ),
      orders.create(
        checkout({ items: [{ skuId: honey, quantity: 1 }] }),
        customer,
      ),
    ]);
    expect([first.status, second.status].sort()).toEqual([
      "fulfilled",
      "rejected",
    ]);
    expect(await stock(honey)).toEqual({ onHand: 5, reserved: 3 });
  });
  it("returns the first order for a repeated request and refuses a changed box", async () => {
    const request = checkout();
    const order = await orders.create(request, customer);
    expect((await orders.create(request, customer)).id).toBe(order.id);
    for (const change of [
      { boxes: [{ ...request.boxes![0], message: "다른 문구" }] },
      {
        boxes: [
          { ...request.boxes![0], pieces: [honey, butter, butter, honey] },
        ],
      },
      { arriveOn: "2026-12-30" },
    ])
      await expect(
        orders.create({ ...request, ...change }, customer),
      ).rejects.toThrow("요청키");
    expect(await stock(honey)).toEqual({ onHand: 5, reserved: 2 });
  });
  it.each([
    ["no date", null],
    ["a day too soon", "2026-12-25"],
    ["a closed day", "2026-12-27"],
  ])("refuses a box with %s", async (_name, date) => {
    await expect(
      orders.create(checkout({ arriveOn: date }), customer),
    ).rejects.toThrow();
    expect(await stock(box4)).toEqual({ onHand: 5, reserved: 0 });
  });
  it("needs something to order and at most twenty of one box", () => {
    expect(checkoutSchema.safeParse(checkout()).success).toBe(true);
    expect(checkoutSchema.safeParse(checkout({ boxes: [] })).success).toBe(
      false,
    );
    const { arriveOn: _date, ...many } = box({ quantity: 21 });
    expect(checkoutSchema.safeParse(checkout({ boxes: [many] })).success).toBe(
      false,
    );
  });
});

describe("public API", () => {
  it("carries one box unchanged from the cart to the payment and the admin", async () => {
    const choices = await findChoices();
    expect(choices.today).toBe("2026-12-24");
    expect(choices.boxes.map((option) => option.slots)).toEqual([4, 6]);
    // 상자에 담을 수 없는 파운드는 고를 수 없다.
    expect(choices.pieces.map((piece) => piece.name).sort()).toEqual([
      "butter",
      "honey",
    ]);
    await saveBox(box());
    const view = await findCart();
    expect(view.totalLabel).toBe("16,500원");
    const [{ purchasable: _purchasable, id: _id, ...shown }] = view.boxes;
    const payment = await prepare({
      items: [],
      boxes: view.boxes.map(({ skuId, pieces, message, quantity }) => ({
        skuId,
        pieces: pieces.map((piece) => piece.skuId),
        message,
        quantity,
      })),
      arriveOn: view.arriveOn,
      expectedTotal: view.total,
      address,
      requestKey: uuid(),
    });
    expect(payment.amount).toBe(view.total);
    for (const order of [
      await findOrder(payment.id),
      await findAdminOrder(payment.id),
    ]) {
      expect(order.boxes).toMatchObject([shown]);
      expect(order.arriveOn).toBe(arriveOn);
    }
    await removeBox(view.boxes[0].id);
    await setArrival(null);
    expect((await findCart()).boxes).toEqual([]);
  });
  it("uses the closed days and preparation days saved by the admin", async () => {
    await saveSettings({ ...settings, prepDays: 5 });
    await expect(saveBox(box())).rejects.toThrow("모자라요");
    await expect(
      saveSettings({ ...settings, closedWeekdays: [0, 1, 2, 3, 4, 5, 6] }),
    ).rejects.toThrow();
    await saveSettings({ ...settings, prepDays: 0 });
    await saveBox(box({ arriveOn: "2026-12-25" }));
    expect((await findCart()).arriveOn).toBe("2026-12-25");
  });
});
