import type { ImageAsset } from "@/lib/image";
import type { GiftSettings } from "@/lib/commerce";

export type GiftBoxOption = {
  skuId: string;
  name: string;
  slots: number;
  price: number;
  available: number;
};
export type GiftPieceOption = {
  skuId: string;
  productId: string;
  slug: string;
  name: string;
  categoryId: string | null;
  price: number;
  priceLabel: string;
  available: number;
  /** 상자 한 칸에 담긴 모습. */
  image: ImageAsset;
};
/** 선물 상자 화면이 고를 수 있는 것 모두. */
export type GiftView = {
  settings: GiftSettings;
  /** 한국 시간의 오늘. 달력은 보는 사람의 시계 대신 이 날짜를 쓴다. */
  today: string;
  boxes: GiftBoxOption[];
  pieces: GiftPieceOption[];
};
