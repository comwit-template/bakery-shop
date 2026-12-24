"use client";
import { useRef, useState } from "react";
import type { ProductView } from "@/lib/commerce";
import { Button } from "@/lib/components/ui/button";

/** 상품 사진. 옆으로 넘기고, 여러 장이면 아래 작은 사진으로 바로 간다. */
export function Gallery({ product }: { product: ProductView }) {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const { images } = product;
  return (
    <div className="bh-gallery">
      <div
        ref={rail}
        onScroll={({ currentTarget: el }) =>
          setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)))
        }
      >
        {images.map((image, i) => (
          <img
            key={image.url}
            src={image.url}
            width={image.width}
            height={image.height}
            alt={`${product.name} ${i + 1}`}
            loading={i === 0 ? "eager" : "lazy"}
          />
        ))}
      </div>
      {images.length > 1 && (
        <ul>
          {images.map((image, i) => (
            <li key={image.url}>
              <Button
                variant="plain"
                size="none"
                aria-label={`${i + 1}번째 사진 보기`}
                aria-pressed={index === i}
                onClick={() =>
                  rail.current?.scrollTo({
                    left: i * rail.current.clientWidth,
                    behavior: "smooth",
                  })
                }
              >
                <img src={image.thumb ?? image.url} alt="" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
