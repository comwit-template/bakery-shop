import type { CartAPI } from "@/services/app/api/cart";
import { mockApi } from "../runtime";
import { cartView } from "../commerce";
export const cart = {
  find: mockApi<CartAPI["find"]>((db) => cartView(db)),
  setQuantity: mockApi<CartAPI["setQuantity"]>((db, skuId, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 0)
      throw new Error("수량을 확인해주세요.");
    db.cart[skuId] = quantity;
  }),
  saveBox: mockApi<CartAPI["saveBox"]>((db, { arriveOn, id, ...box }) => {
    const saved = { ...box, id: id ?? crypto.randomUUID() };
    db.arriveOn = arriveOn;
    db.boxes = id
      ? db.boxes.map((item) => (item.id === id ? saved : item))
      : [...db.boxes, saved];
  }),
  removeBox: mockApi<CartAPI["removeBox"]>((db, id) => {
    db.boxes = db.boxes.filter((box) => box.id !== id);
  }),
  setArrival: mockApi<CartAPI["setArrival"]>((db, date) => {
    db.arriveOn = date;
  }),
} satisfies CartAPI;
