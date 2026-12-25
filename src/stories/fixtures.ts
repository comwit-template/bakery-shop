import {
  boxName,
  emptyProductDetail,
  formatMoney,
  formatPriceRange,
  formatOptions,
  formatOrderNumber,
} from "@/lib/commerce";
import { kstCompactDateTime } from "@/lib/kst";
import { sampleData } from "@/lib/sample-shop";
import type {
  ProductView,
  InventoryView,
  OrderView,
  PaymentView,
  DashboardView,
  CustomerView,
  SettingsView,
} from "@/lib/commerce";
import type { ReviewRow } from "@/lib/content";
import { sampleContent } from "@/lib/sample-shop/content-items";
import type { MockContent } from "./mocks/content";
import type { ListQuery } from "@/services/admin/_components/commerce";
export const product: ProductView = {
  id: "0195aa00-1111-7111-8111-111111111111",
  name: "에센셜 코튼 티셔츠",
  slug: "essential-cotton-tee",
  description: "매일 편안하게 입는 코튼 티셔츠",
  categoryId: null,
  status: "active",
  statusLabel: "판매 중",
  images: [],
  detail: emptyProductDetail(),
  boxImage: null,
  createdLabel: kstCompactDateTime(new Date("2026-10-14T09:00:00+09:00")),
  priceLabel: formatPriceRange([29000]),
  skus: [
    {
      id: "0195aa00-2222-7222-8222-222222222222",
      code: "TEE-BLACK-M",
      options: [
        { name: "색상", value: "블랙" },
        { name: "사이즈", value: "M" },
      ],
      optionLabel: formatOptions([
        { name: "색상", value: "블랙" },
        { name: "사이즈", value: "M" },
      ]),
      price: 29000,
      priceLabel: formatMoney(29000),
      slots: 0,
      onHand: 24,
      reserved: 3,
      available: 21,
      active: true,
    },
  ],
};
export const inventory: InventoryView = {
  ...product.skus[0],
  productId: product.id,
  productName: product.name,
};
export const payment: PaymentView = {
  id: "0195aa00-4444-7444-8444-444444444444",
  orderId: "0195aa00-3333-7333-8333-333333333333",
  displayOrderNumber: formatOrderNumber(
    "order-0195aa00-3333-7333-8333-333333333333",
  ),
  providerOrderId: "order-0195aa00-3333-7333-8333-333333333333",
  status: "done",
  statusLabel: "결제 완료",
  amount: 58000,
  amountLabel: formatMoney(58000),
  refundedAmount: 0,
  refundedLabel: "0원",
  refundableAmount: 58000,
  mode: "test",
  method: "카드",
  receiptUrl: null,
  lastError: null,
  pendingRefundId: null,
  createdLabel: kstCompactDateTime(new Date("2026-10-14T10:00:00+09:00")),
};
export const order: OrderView = {
  id: payment.orderId,
  number: payment.providerOrderId,
  displayNumber: formatOrderNumber(
    "order-0195aa00-3333-7333-8333-333333333333",
  ),
  customerEmail: "customer@example.test",
  status: "confirmed",
  statusLabel: "주문 확인",
  paymentStatus: "paid",
  paymentLabel: "결제 완료",
  fulfillmentStatus: "unfulfilled",
  fulfillmentLabel: "발송 전",
  total: 58000,
  totalLabel: formatMoney(58000),
  arriveOn: null,
  createdLabel: kstCompactDateTime(new Date("2026-10-14T10:00:00+09:00")),
  expiresLabel: kstCompactDateTime(new Date("2026-10-14T10:30:00+09:00")),
  subtotalLabel: formatMoney(58000),
  discount: 0,
  discountLabel: "-0원",
  couponName: null,
  shippingFee: 0,
  shippingLabel: "0원",
  address: {
    name: "샘플 고객",
    phone: "010-0000-0000",
    postalCode: "00000",
    address: "스토리북 예시 주소",
    detail: "101호",
    memo: "문 앞에 놓아주세요",
  },
  items: [
    {
      id: "0195aa00-5555-7555-8555-555555555555",
      skuId: inventory.id,
      name: product.name,
      skuCode: inventory.code,
      optionLabel: inventory.optionLabel,
      unitPrice: inventory.price,
      priceLabel: inventory.priceLabel,
      quantity: 2,
      refundedQuantity: 0,
      refundableQuantity: 2,
      discount: 0,
      refundedAmount: 0,
      image: null,
      boxId: null,
    },
  ],
  boxes: [],
  payment,
  refunds: [],
  shipment: null,
  history: [
    {
      id: "history-1",
      action: "결제 승인",
      createdLabel: kstCompactDateTime(new Date("2026-10-14T10:00:00+09:00")),
    },
  ],
};
export const dashboard: DashboardView = {
  products: 24,
  orders: 128,
  grossLabel: "5,824,000원",
  netLabel: "5,679,000원",
  refundedLabel: "145,000원",
  lowStock: 3,
  needsReview: 2,
  recent: [order],
};
export const customer: CustomerView = {
  id: "story-customer",
  name: "샘플 고객",
  email: "customer@example.test",
  emailVerified: true,
  createdLabel: kstCompactDateTime(new Date("2026-10-12T14:20:00+09:00")),
};
export const settings: SettingsView = {
  shippingFeeLabel: "3,000원",
  freeShippingThresholdLabel: "50,000원",
  name: "샘플 스토어",
  mode: "test",
  shippingFee: 3000,
  freeShippingThreshold: 50000,
  reservationMinutes: 30,
  paymentReady: false,
  notificationReady: false,
  notificationChannel: "sms",
  databaseReady: true,
  storageReady: true,
  appUrl: "https://shop.example.test",
};
const content = sampleContent();
/** 견본 상점을 채운 화면. 관리자 화면을 소개용으로 찍을 때도 쓴다: `parameters: { apiMock: { data: sampleStore } }` */
export const sampleStore = {
  products: sampleData.products.map((item) => ({
    ...item,
    createdLabel: product.createdLabel,
  })),
  categories: sampleData.categories,
  storefront: {
    banners: sampleData.home.banners,
    announcements: content.announcements,
    collections: sampleData.home.sections.flatMap((section) =>
      section.type === "products"
        ? [
            {
              title: section.title,
              ...(section.image ? { image: section.image } : {}),
              productIds: section.products.map((item) => item.id),
            },
          ]
        : [],
    ),
  },
  content: {
    ...content,
    events: content.events.map((event) => ({ ...event, id: event.slug })),
    articles: content.articles.map((item) => ({ ...item, id: item.slug })),
    claims: [],
    reviews: [],
  } satisfies MockContent,
  gift: sampleData.gift,
  cart: {},
};
/** 선물 상자가 들어간 견본 주문. 견본 상품이 바뀌어도 있는 것으로 채운다. */
export const giftOrder: OrderView = (() => {
  const { products } = sampleData;
  const gift = products.find((item) => item.skus.some((sku) => sku.slots));
  const boxable = products.filter((item) => item.boxImage);
  if (!gift || !boxable.length) return order;
  const box = gift.skus.at(1) ?? gift.skus[0];
  const pieces = Array.from(
    { length: box.slots },
    (_, index) => boxable[index % boxable.length],
  );
  const loose = boxable.at(6) ?? boxable[0];
  const unitPrice = pieces.reduce(
    (sum, piece) => sum + piece.skus[0].price,
    box.price,
  );
  const total = unitPrice * 2 + loose.skus[0].price * 4;
  const line = (
    item: ProductView,
    sku: ProductView["skus"][number],
    quantity: number,
    boxId: string | null,
  ): OrderView["items"][number] => ({
    id: `${boxId ?? "item"}-${sku.id}`,
    skuId: sku.id,
    name: item.name,
    skuCode: sku.code,
    optionLabel: sku.optionLabel,
    unitPrice: sku.price,
    priceLabel: sku.priceLabel,
    quantity,
    refundedQuantity: 0,
    refundableQuantity: quantity,
    discount: 0,
    refundedAmount: 0,
    image: item.images[0],
    boxId,
  });
  return {
    ...order,
    id: "0195aa00-6666-7666-8666-666666666666",
    arriveOn: "2027-01-05",
    total,
    totalLabel: formatMoney(total),
    subtotalLabel: formatMoney(total),
    boxes: [
      {
        id: "gift-box-line",
        skuId: box.id,
        name: boxName(box),
        slots: box.slots,
        pieces: pieces.map((piece) => ({
          skuId: piece.skus[0].id,
          name: piece.name,
          image: piece.boxImage,
        })),
        message: "새해 복 많이 받으세요.",
        quantity: 2,
        unitPrice,
        priceLabel: formatMoney(unitPrice),
      },
    ],
    items: [
      line(gift, box, 2, "gift-box-line"),
      ...[...new Set(pieces)].map((piece) =>
        line(
          piece,
          piece.skus[0],
          pieces.filter((item) => item === piece).length * 2,
          "gift-box-line",
        ),
      ),
      line(loose, loose.skus[0], 4, null),
    ],
    payment: {
      ...payment,
      amount: total,
      amountLabel: formatMoney(total),
      refundableAmount: total,
    },
  };
})();
export function listQuery<T>(
  items: T[],
  state: "ready" | "loading" | "error" = "ready",
): ListQuery<T> {
  return {
    data: {
      items,
      total: items.length,
      page: 1,
      limit: 10,
      totalPages: items.length ? 1 : 0,
    },
    isLoading: state === "loading",
    isFetching: false,
    isSuccess: state === "ready",
    isError: state === "error",
    error: state === "error" ? "데이터를 불러오지 못했습니다." : null,
  };
}

const productNamed = (id: string) =>
  sampleData.products.find((item) => item.id === id)!;
/** 스토리에서만 쓰는 리뷰. 견본 상점과 `seed:catalog` 에는 들어가지 않는다. */
export const reviewExamples: ReviewRow[] = [
  {
    id: "review-1",
    productId: "financier-butter",
    productName: productNamed("financier-butter").name,
    author: "예**",
    rating: 5,
    content:
      "스토리북 예시 리뷰입니다. 사진과 고른 항목이 함께 나오는 모습을 봅니다.",
    images: [productNamed("financier-butter").images[0]],
    attributes: [
      { name: "누구에게", value: "가족" },
      { name: "단맛", value: "알맞아요" },
      { name: "보관", value: "실온" },
    ],
    optionLabel: "기본",
    dateLabel: "2026. 10. 14.",
    reply: "스토리북 예시 답글입니다.",
    status: "visible",
    statusLabel: "공개",
    featured: true,
  },
  {
    id: "review-2",
    productId: "financier-butter",
    productName: productNamed("financier-butter").name,
    author: "시**",
    rating: 4,
    content: "스토리북 예시 리뷰입니다. 사진이 없는 리뷰입니다.",
    images: [],
    attributes: [
      { name: "누구에게", value: "회사" },
      { name: "단맛", value: "덜 달아요" },
    ],
    optionLabel: "기본",
    dateLabel: "2026. 10. 12.",
    reply: null,
    status: "visible",
    statusLabel: "공개",
    featured: false,
  },
];
