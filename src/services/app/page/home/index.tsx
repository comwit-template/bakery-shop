"use client";
import { Suspense } from "react";
import Link from "next/link";
import { Recover } from "@/lib/components/recover";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { HomeContent } from "./content";
export default function Home() {
  return (
    <AppScreen>
      <Recover fallback={<HomeUnavailable />}>
        <Suspense
          fallback={
            <div className="shop-loading" role="status">
              상품을 불러오는 중…
            </div>
          }
        >
          <HomeContent />
        </Suspense>
      </Recover>
    </AppScreen>
  );
}

/** 홈 내용을 못 받아도 과자는 고를 수 있게 한다. */
function HomeUnavailable() {
  return (
    <>
      <main className="bh-page bh-empty">
        <img src="/gift/box.webp" alt="" width={480} height={480} />
        <p role="alert">홈을 불러오지 못했어요.</p>
        <div>
          <Button asChild size="lg">
            <Link href="/products">과자 고르기</Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => window.location.reload()}
          >
            다시 시도
          </Button>
        </div>
      </main>
      <ShopFooter />
    </>
  );
}
