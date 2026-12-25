"use client";
import { MarkdownViewer } from "@/lib/components/ui/markdown-viewer";
import type { ContentBlockView } from "@/lib/content";
import { AddableGrid } from "./quick-add";

/** 이벤트와 매거진의 본문. */
export function ContentBody({ blocks }: { blocks: ContentBlockView[] }) {
  return (
    <div className="bh-body">
      {blocks.map((block, index) => {
        if (block.type === "text")
          return (
            <MarkdownViewer
              key={index}
              value={block.markdown}
              className="bh-prose"
            />
          );
        if (block.type === "image")
          return (
            <figure
              key={index}
              data-tall={block.image.height > block.image.width || undefined}
            >
              <img
                src={block.image.url}
                width={block.image.width}
                height={block.image.height}
                alt={block.alt}
                loading="lazy"
              />
              {block.caption && <figcaption>{block.caption}</figcaption>}
            </figure>
          );
        return (
          <section key={index} className="bh-body-products">
            {block.title && <h2>{block.title}</h2>}
            <AddableGrid products={block.products} />
          </section>
        );
      })}
    </div>
  );
}

export function ContentBodyBones() {
  return <div className="bh-body min-h-80" aria-busy="true" />;
}
