"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * 서버가 그린 화면을 이어받은 다음부터 true. 장바구니처럼 브라우저에만 있는 값을 여러 곳에서 함께 읽을 때 쓴다.
 * 먼저 이어받은 곳이 값을 채우면 늦게 이어받는 곳의 첫 화면이 서버와 달라지므로, 그 전에는 빈 값으로 그린다.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
