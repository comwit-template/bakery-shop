import { describe, expect, it } from "vitest";
import {
  addDays,
  arrivalProblem,
  arrivalRange,
  boxColumns,
  boxParts,
  dateSchema,
  formatArrival,
  giftSettingsSchema,
  koreaToday,
  stockDemand,
} from "@/lib/commerce";

const settings = giftSettingsSchema.parse({
  closedWeekdays: [0],
  closedDates: ["2027-01-01"],
  prepDays: 2,
  maxDays: 30,
});
// 2026-12-24 는 목요일, 27일이 일요일이다.
const thursday = "2026-12-24";

describe("arrival date", () => {
  it("uses the Korean date, not the server's", () => {
    expect(koreaToday(new Date("2026-12-24T14:59:59Z"))).toBe("2026-12-24");
    expect(koreaToday(new Date("2026-12-24T15:00:00Z"))).toBe("2026-12-25");
  });
  it("counts open days only while baking and wrapping", () => {
    // 금, 토 이틀을 준비하고 일요일은 쉬므로 월요일부터다.
    expect(arrivalRange(settings, thursday)).toEqual({
      first: "2026-12-28",
      last: "2027-01-23",
    });
    // 30일(수)에 주문하면 목요일과 토요일에 준비한다. 새해 첫날과 일요일은 건너뛴다.
    expect(arrivalRange(settings, "2026-12-30")!.first).toBe("2027-01-04");
    expect(arrivalRange({ ...settings, prepDays: 0 }, thursday)!.first).toBe(
      "2026-12-25",
    );
  });
  it.each([
    ["2026-12-20", "지난 날짜"],
    [thursday, "지난 날짜"],
    ["2026-12-26", "시간이 모자라요"],
    ["2026-12-27", "쉬는 날"],
    ["2027-01-01", "쉬는 날"],
    ["2027-01-24", "쉬는 날"],
    ["2027-01-25", "아직 주문"],
    ["2027-02-30", "확인"],
    ["내일", "확인"],
  ])("refuses %s", (date, reason) => {
    expect(arrivalProblem(settings, date, thursday)).toContain(reason);
  });
  it("accepts the first and last selectable day", () => {
    expect(arrivalProblem(settings, "2026-12-28", thursday)).toBeNull();
    expect(arrivalProblem(settings, "2027-01-23", thursday)).toBeNull();
    expect(formatArrival("2027-01-23")).toBe("1월 23일 토요일");
  });
  it("offers no day when every day is closed", () => {
    const dates = Array.from({ length: 40 }, (_, i) =>
      addDays(thursday, i + 1),
    );
    const closed = { ...settings, closedDates: dates };
    expect(arrivalRange(closed, thursday)).toBeNull();
    expect(arrivalProblem(closed, addDays(thursday, 41), thursday)).toContain(
      "아직",
    );
    expect(
      giftSettingsSchema.safeParse({ closedWeekdays: [0, 1, 2, 3, 4, 5, 6] })
        .success,
    ).toBe(false);
    expect(dateSchema.safeParse("2028-02-29").success).toBe(true);
  });
});

describe("gift box arithmetic", () => {
  it("adds loose items and every box to one stock count", () => {
    const box = { skuId: "box", pieces: ["a", "b", "a", "c"], quantity: 3 };
    expect(boxParts(box)).toEqual([
      { skuId: "box", quantity: 1 },
      { skuId: "a", quantity: 2 },
      { skuId: "b", quantity: 1 },
      { skuId: "c", quantity: 1 },
    ]);
    expect(
      Object.fromEntries(stockDemand([{ skuId: "a", quantity: 4 }], [box])),
    ).toEqual({ a: 10, box: 3, b: 3, c: 3 });
  });
  it("lays out 4, 6 and 9 slots", () => {
    expect([4, 6, 9].map(boxColumns)).toEqual([2, 3, 3]);
  });
});
