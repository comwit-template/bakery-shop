"use client";

import { Suspense, use } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { ProductListSkeleton } from "./skeleton";
import { Catalog } from "./catalog";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function Products({ searchParams }: Props) {
  return (
    <AppScreen>
      <main className="bh-page">
        <Suspense fallback={<ProductListSkeleton />}>
          <RouteCatalog searchParams={searchParams} />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}

function RouteCatalog({ searchParams }: Props) {
  // Next keeps this page mounted during exit. Its own searchParams stay scoped to this entry.
  const query = use(searchParams);
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === "string") params.set(key, value);
    else value?.forEach((item) => params.append(key, item));
  }
  return <Catalog params={params} />;
}
