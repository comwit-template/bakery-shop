"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { SectionView, StorefrontView } from "@/lib/storefront";
import { storefrontText as text } from "@/lib/ui-text";
import { useCatalog } from "@/services/app/state/catalog";
import { ProductCard } from "@/services/app/_components/product-card";
import { ReviewCards } from "@/services/app/_components/review-cards";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import {
  ArticleCards,
  EventCards,
} from "@/services/app/_components/story-cards";
import { BannerRail } from "./banner-rail";
import { GiftStrip } from "./gift-strip";

type ProductSection = Extract<SectionView, { type: "products" }>;

/** 관리자가 정한 구역을 순서대로 그린다. 서버가 켜져 있고 내용이 있는 구역만 보낸다. */
export function HomeContent() {
  const home = useCatalog((s) => s.home.suspend()).data;
  if (!home) return null;
  const shelves = home.sections.filter(
    (section) => section.type === "products",
  );
  return (
    <main>
      {home.sections[0]?.type !== "banners" && <div className="bh-top" />}
      {home.sections.map((section, index) => (
        <Section key={index} section={section} home={home} shelves={shelves} />
      ))}
      <ShopFooter />
    </main>
  );
}

function Section({
  section,
  home,
  shelves,
}: {
  section: SectionView;
  home: StorefrontView;
  shelves: ProductSection[];
}) {
  switch (section.type) {
    case "banners":
      return (
        <div className="bh-top">
          <BannerRail banners={home.banners} />
        </div>
      );
    case "categories":
      return (
        <nav aria-label={text.categories} className="bh-categories">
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
      );
    case "products":
      return (
        <>
          <Shelf section={section} side={photoSide(shelves, section)} />
          {section === shelves[0] && <GiftStrip />}
        </>
      );
    case "events":
      return (
        <section className="bh-section">
          <Heading title={section.title || text.events} href="/events" />
          <EventCards events={section.events} />
        </section>
      );
    case "articles":
      return (
        <section className="bh-section">
          <Heading title={section.title || text.articles} href="/magazine" />
          <ArticleCards articles={section.articles} />
        </section>
      );
    case "reviews":
      return (
        <section className="bh-section">
          <h2>{section.title || text.reviews}</h2>
          <ReviewCards reviews={section.reviews} />
        </section>
      );
  }
}

/** 사진이 있는 진열만 세어 왼쪽과 오른쪽에 번갈아 놓는다. */
const photoSide = (shelves: ProductSection[], section: ProductSection) =>
  section.image
    ? shelves.filter((shelf) => shelf.image).indexOf(section) % 2
    : undefined;

function Shelf({ section, side }: { section: ProductSection; side?: number }) {
  const { title, image, products } = section;
  return (
    <section className="bh-section">
      <h2>{title || text.newArrivals}</h2>
      <ul className="bh-grid" data-photo={side}>
        {image && (
          <li className="bh-grid-photo">
            <img
              src={image.url}
              width={image.width}
              height={image.height}
              alt=""
              loading="lazy"
            />
          </li>
        )}
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Heading({ title, href }: { title: string; href: string }) {
  return (
    <header className="bh-heading">
      <h2>{title}</h2>
      <Link href={href} aria-label={`${title} ${text.viewAll}`}>
        {text.viewAll}
        <ChevronRight aria-hidden="true" />
      </Link>
    </header>
  );
}
