import {
  boxName,
  formatMoney,
  formatOptions,
  formatPriceRange,
  koreaToday,
  type CategoryView,
  type ProductView,
} from "@/lib/commerce";
import type { GiftView } from "@/lib/gift";
import type { ImageAsset } from "@/lib/image";
import { shopInfo } from "@/lib/shop-info";
import type { StorefrontView } from "@/lib/storefront";
import type { CatalogAPI } from "@/services/app/api/catalog";
import type { GiftAPI } from "@/services/app/api/gift";
import type { StorefrontAPI } from "@/services/app/api/storefront";
import { sampleContentApis, sampleHomeContent } from "./content";
import {
  banners,
  categories as groups,
  detailNotice,
  gift,
  items,
  pictureSize,
  sections,
} from "./items";

const STOCK = 40;
function picture(file: string): ImageAsset {
  const [width, height] = pictureSize(file);
  return { url: `/sample/${file}`, width, height };
}

const categories: CategoryView[] = groups.map(({ id, name, image }) => ({
  id,
  slug: id,
  name,
  image: picture(image),
}));

const products: ProductView[] = items.map((item) => {
  const variants = item.variants?.items ?? [{ value: "", price: item.price }];
  const skus = variants.map(
    ({ value, price, slots = 0, stock = item.stock ?? STOCK }, index) => {
      const options = item.variants
        ? [{ name: item.variants.name, value }]
        : [];
      return {
        id: `${item.id}-${index + 1}`,
        code: `${item.id}-${index + 1}`,
        options,
        optionLabel: formatOptions(options),
        price,
        priceLabel: formatMoney(price),
        slots,
        onHand: stock,
        reserved: 0,
        available: stock,
        active: true,
      };
    },
  );
  return {
    id: item.id,
    slug: item.id,
    name: item.name,
    description: item.description,
    categoryId: item.category,
    status: "active",
    statusLabel: "판매 중",
    images: item.images.map(picture),
    boxImage: item.boxImage ? picture(item.boxImage) : null,
    detail: {
      scenes: item.scenes.map((scene) => ({
        ...scene,
        image: picture(scene.image),
      })),
      swatches: [],
      facts: item.facts.map(([name, value]) => ({ name, value })),
      table: { title: "", columns: [], rows: [] },
      pairs: item.pairs ?? [],
      notice: detailNotice,
    },
    skus,
    priceLabel: formatPriceRange(skus.map((sku) => sku.price)),
    createdLabel: "",
  };
});
const productById = new Map(products.map((product) => [product.id, product]));

/** 이벤트 기간과 띠 안내가 오늘에 맞게 나오도록 부를 때마다 만든다. */
const home = (): StorefrontView => {
  const { sections: more, ...content } = sampleHomeContent();
  return {
    name: shopInfo.name,
    categories,
    banners: banners.map(
      ({ image, title, text, color, category, product, path }) => ({
        image: picture(image),
        alt: title,
        title,
        text,
        color,
        href:
          path ??
          (category
            ? `/products?category=${category}`
            : product
              ? `/products/${product}`
              : "/products"),
        enabled: true,
      }),
    ),
    sections: [
      { type: "banners" },
      { type: "categories" },
      ...sections.map(({ title, image, items }) => ({
        type: "products" as const,
        source: "manual" as const,
        title,
        ...(image ? { image: picture(image) } : {}),
        products: items.flatMap((id) => productById.get(id) ?? []),
      })),
      ...more,
    ],
    ...content,
  };
};

/** 선물 상자와 상자에 담을 수 있는 과자. 상자는 상품의 SKU 이고 칸 수로 가려낸다. */
const giftChoices: Omit<GiftView, "today"> = {
  settings: gift,
  boxes: products
    .flatMap((product) => product.skus)
    .filter((sku) => sku.slots > 0)
    .map((sku) => ({
      skuId: sku.id,
      name: boxName(sku),
      slots: sku.slots,
      price: sku.price,
      available: sku.available,
    })),
  pieces: products.flatMap(({ boxImage, skus, ...product }) =>
    boxImage
      ? skus.map((sku) => ({
          skuId: sku.id,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          categoryId: product.categoryId,
          price: sku.price,
          priceLabel: sku.priceLabel,
          available: sku.available,
          image: boxImage,
        }))
      : [],
  ),
};

/** 화면, 테스트, 스토리, `pnpm seed:catalog` 가 함께 쓰는 견본 내용. */
export const sampleData = {
  products,
  categories,
  gift,
  get home() {
    return home();
  },
};

export const sampleStorefront: StorefrontAPI = {
  find: async () => structuredClone(home()),
};
export const { events: sampleEvents, articles: sampleArticles } =
  sampleContentApis(productById);
export const sampleGift: GiftAPI = {
  find: async () => ({ ...structuredClone(giftChoices), today: koreaToday() }),
};

const compact = (text: string) =>
  text.normalize("NFC").replaceAll(/\s/g, "").toLowerCase();

export const sampleCatalog: CatalogAPI = {
  find: async (id) => structuredClone(productById.get(id) ?? null),
  categories: async () => structuredClone(categories),
  async findAll(filter, { page, limit }) {
    const search = compact(filter.search);
    const found = products.filter(
      (product) =>
        (!filter.categoryId || product.categoryId === filter.categoryId) &&
        compact(product.name).includes(search),
    );
    return {
      items: structuredClone(found.slice((page - 1) * limit, page * limit)),
      page,
      limit,
      total: found.length,
      totalPages: Math.ceil(found.length / limit),
    };
  },
};
