"use client";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { useCatalog } from "@/services/app/state/catalog";
import { ProductCard } from "@/services/app/_components/product-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { BannerRail } from "./banner-rail";
import { GiftStrip } from "./gift-strip";
/** 사진이 있는 진열만 세어 왼쪽과 오른쪽에 번갈아 놓는다. */
const photoSide = (sections: { image?: unknown }[], index: number) =>
  sections[index].image
    ? sections.slice(0, index).filter((section) => section.image).length % 2
    : undefined;

export function HomeContent({ newArrivals }: { newArrivals: ReactNode }) {
  const home = useCatalog((s) => s.home.suspend()).data;
  if (!home) return null;
  return (
    <main>
      <div className="bh-top">
        {home.banners.length > 0 && <BannerRail banners={home.banners} />}
      </div>
      {home.categories.length > 0 && (
        <nav aria-label="상품 카테고리" className="bh-categories">
          {home.categories.map((category) => (
            <Link key={category.id} href={`/products?category=${category.id}`}>
              {category.image && (
                <img
                  src={category.image.thumb ?? category.image.url}
                  width={category.image.width}
                  height={category.image.height}
                  alt=""
                />
              )}
              {category.name}
            </Link>
          ))}
        </nav>
      )}
      {home.collections.map((collection, index) => (
        <Fragment key={collection.title + index}>
          <section className="bh-section">
            <h2>{collection.title}</h2>
            <ul
              className="bh-grid"
              data-photo={photoSide(home.collections, index)}
            >
              {collection.image && (
                <li className="bh-grid-photo">
                  <img
                    src={collection.image.url}
                    width={collection.image.width}
                    height={collection.image.height}
                    alt=""
                    loading="lazy"
                  />
                </li>
              )}
              {collection.products.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          </section>
          {index === 0 && <GiftStrip />}
        </Fragment>
      ))}
      {home.collections.length === 0 && newArrivals}
      <ShopFooter />
    </main>
  );
}
