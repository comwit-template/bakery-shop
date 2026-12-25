"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/lib/components/ui/button";
import { MarkdownViewer } from "@/lib/components/ui/markdown-viewer";
import { keepPreviousKey } from "@/lib/state";
import { useNotices } from "@/services/app/state/notices";

export function NoticeDetailRoute() {
  const { id } = useParams<{ id?: string }>();
  return <NoticeDetail id={id} />;
}

export default function NoticeDetail({ id }: { id: string | undefined }) {
  const detail = useNotices((s) => s.detail.suspend(id ?? keepPreviousKey));
  const notice = detail.data;
  if (id == null && !notice && !detail.isSuccess) return null;
  if (!notice)
    return (
      <main className="bh-page bh-empty">
        <p>찾는 공지가 없어요.</p>
        <div>
          <Button asChild size="lg" variant="outline">
            <Link href="/notices">공지 보기</Link>
          </Button>
        </div>
      </main>
    );
  return (
    <main className="bh-page bh-order" aria-busy={detail.isPartial}>
      <h1>{notice.title}</h1>
      <p className="bh-note">{notice.dateLabel}</p>
      <MarkdownViewer value={notice.content} className="bh-prose" />
    </main>
  );
}
