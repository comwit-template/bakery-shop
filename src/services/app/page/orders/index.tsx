"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useOrders } from "@/services/app/state/orders";
import { Button } from "@/lib/components/ui/button";
import { Pager } from "@/lib/components/ui/pager";
export default function Orders() {
  const state = useOrders((s) => ({
    list: s.list.load({
      filter: s.filter,
      pageable: { page: s.page, limit: 20 },
    }),
    actions: s.actions,
  }));
  return (
    <main className="bh-page bh-order">
      <h1>주문 내역</h1>
      {state.list.isError ? (
        <p role="alert">주문을 불러오지 못했습니다.</p>
      ) : state.list.isLoading ? (
        <p role="status">불러오는 중…</p>
      ) : (
        <>
          <ul className="bh-orders">
            {state.list.data.items.map((order) => (
              <li key={order.id}>
                <Link href={`/account/orders/${order.id}`}>
                  <div>
                    <strong>{order.createdLabel}</strong>
                    <span>
                      {order.displayNumber ?? order.number} ·{" "}
                      {order.statusLabel}
                    </span>
                  </div>
                  <b>{order.totalLabel}</b>
                  <ChevronRight aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          {state.list.data.items.length === 0 && (
            <div className="bh-empty">
              <img src="/gift/box.webp" alt="" width={480} height={480} />
              <p>아직 주문한 내역이 없어요.</p>
              <div>
                <Button asChild size="lg">
                  <Link href="/products">과자 고르기</Link>
                </Button>
              </div>
            </div>
          )}
          <Pager
            page={state.list.data.page}
            totalPages={state.list.data.totalPages}
            onChange={(page) => state.actions.setPage(page)}
          />
        </>
      )}
    </main>
  );
}
