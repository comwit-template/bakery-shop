"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Pager } from "@/lib/components/ui/pager";
import { useNotices } from "@/services/app/state/notices";

export default function Notices() {
  return (
    <main className="bh-page bh-order">
      <h1>공지</h1>
      <Suspense fallback={<p role="status">불러오는 중…</p>}>
        <NoticeList />
      </Suspense>
    </main>
  );
}

function NoticeList() {
  const [page, setPage] = useState(1);
  const list = useNotices((s) => s.list.suspend(page));
  if (list.isError) return <p role="alert">{list.error}</p>;
  if (!list.data.items.length)
    return <p className="bh-none">아직 올린 공지가 없어요.</p>;
  return (
    <>
      <ul className="bh-orders">
        {list.data.items.map((notice) => (
          <li key={notice.id}>
            <Link href={"/notices/" + notice.id}>
              <div>
                <strong data-pinned={notice.pinned || undefined}>
                  {notice.title}
                </strong>
                <span>{notice.dateLabel}</span>
              </div>
              <ChevronRight aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <Pager page={page} totalPages={list.data.totalPages} onChange={setPage} />
    </>
  );
}
