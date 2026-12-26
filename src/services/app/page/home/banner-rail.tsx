"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { storefrontText as text } from "@/lib/ui-text";
import type { StorefrontView } from "@/lib/storefront";

/** 낮은 배너 줄. PC 에서는 두 장씩, 휴대폰에서는 한 장과 다음 장의 끝이 보인다. */
export function BannerRail({
  banners,
}: {
  banners: StorefrontView["banners"];
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState({ index: 0, end: false });
  function step(direction: number) {
    const el = rail.current;
    const slides = el ? [...el.children] : [];
    if (!el || !slides.length) return;
    // 끝에서 다음을 누르면 처음으로, 처음에서 이전을 누르면 끝으로 간다.
    const next =
      direction > 0
        ? at.end
          ? 0
          : at.index + 1
        : at.index
          ? at.index - 1
          : slides.length - 1;
    el.scrollTo({
      left:
        (slides[next] as HTMLElement).offsetLeft -
        (slides[0] as HTMLElement).offsetLeft,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section aria-label={text.banners} className="bh-banners">
      <div
        className="bh-banner-rail"
        ref={rail}
        onScroll={({ currentTarget: el }) => {
          const step = el.scrollWidth / banners.length;
          const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
          setAt({ index: Math.round(el.scrollLeft / step), end });
        }}
      >
        {banners.map((banner, i) => (
          <Link
            key={banner.image.url + i}
            href={banner.href}
            className="bh-banner"
            style={{ background: banner.color }}
          >
            <img
              src={banner.image.url}
              width={banner.image.width}
              height={banner.image.height}
              alt={banner.title ? "" : banner.alt}
              loading={i < 2 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
            />
            {banner.title && (
              <span>
                <strong>{banner.title}</strong>
                {banner.text && <small>{banner.text}</small>}
                {banner.href === "/gift" && (
                  <span className="bh-banner-action">
                    선물 상자 구성하기{" "}
                    <ChevronRight size={16} aria-hidden="true" />
                  </span>
                )}
              </span>
            )}
          </Link>
        ))}
      </div>
      {banners.length > 1 && (
        <div className="bh-banner-nav">
          <Button
            variant="plain"
            size="none"
            aria-label={text.previousBanner}
            onClick={() => step(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button
            variant="plain"
            size="none"
            aria-label={text.nextBanner}
            onClick={() => step(1)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}
    </section>
  );
}
