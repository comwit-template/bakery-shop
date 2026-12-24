import { z } from "zod";

const DAY = 86_400_000;
const LONGEST = 365;

/** `2027-01-02` 처럼 시각이 없는 날짜. 2월 30일 같은 없는 날은 받지 않는다. */
export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(value + "T00:00:00Z");
    return !Number.isNaN(+date) && date.toISOString().slice(0, 10) === value;
  }, "날짜를 확인해주세요.");

/** 선물 설정. 관리자 설정 화면에서 고치고 `storefront_content` 의 `gift` 문서에 저장한다. */
export const giftSettingsSchema = z.object({
  /** 매주 쉬는 요일. 0 이 일요일이다. 적어도 하루는 열어 둔다. */
  closedWeekdays: z.array(z.number().int().min(0).max(6)).max(6).default([]),
  /** 명절처럼 따로 쉬는 날. */
  closedDates: z.array(dateSchema).max(100).default([]),
  /** 굽고 포장하는 데 걸리는 날. 쉬는 날은 세지 않는다. */
  prepDays: z.number().int().min(0).max(30).default(2),
  /** 오늘부터 며칠 뒤까지 고를 수 있는지. */
  maxDays: z.number().int().min(14).max(120).default(45),
  /** 카드 문구를 고를 때 보여 주는 예시. */
  phrases: z.array(z.string().trim().min(1).max(60)).max(8).default([]),
});
export type GiftSettings = z.infer<typeof giftSettingsSchema>;
export const defaultGiftSettings = (): GiftSettings =>
  giftSettingsSchema.parse({ closedWeekdays: [0] });

/** 한국 시간의 오늘. 서버와 브라우저의 시간대와 상관없이 같다. */
export const koreaToday = (now = new Date()) =>
  new Date(now.getTime() + 9 * 3_600_000).toISOString().slice(0, 10);

const time = (date: string) => Date.parse(date + "T00:00:00Z");
export const addDays = (date: string, days: number) =>
  new Date(time(date) + days * DAY).toISOString().slice(0, 10);

export const isClosed = (settings: GiftSettings, date: string) =>
  settings.closedWeekdays.includes(new Date(time(date)).getUTCDay()) ||
  settings.closedDates.includes(date);

/** 고를 수 있는 첫날과 마지막 날. 준비 일수를 채운 다음의 첫 영업일부터다. 고를 날이 없으면 null. */
export function arrivalRange(settings: GiftSettings, today: string) {
  const last = addDays(today, settings.maxDays);
  let left = settings.prepDays;
  for (let step = 1; step <= LONGEST; step++) {
    const date = addDays(today, step);
    if (date > last) return null;
    if (isClosed(settings, date)) continue;
    if (left === 0) return { first: date, last };
    left -= 1;
  }
  return null;
}

/** 이 날 도착하게 보낼 수 없는 까닭. 보낼 수 있으면 null. */
export function arrivalProblem(
  settings: GiftSettings,
  date: string,
  today: string,
): string | null {
  if (!dateSchema.safeParse(date).success) return "도착일을 확인해주세요.";
  if (date <= today) return "지난 날짜나 오늘은 고를 수 없어요.";
  if (isClosed(settings, date)) return "쉬는 날에는 받으실 수 없어요.";
  const range = arrivalRange(settings, today);
  if (!range || date > range.last)
    return "아직 주문을 받지 않는 날이에요. 더 가까운 날을 골라주세요.";
  if (date < range.first)
    return "굽고 포장할 시간이 모자라요. 더 뒤의 날을 골라주세요.";
  return null;
}

/** `1월 2일 토요일` */
export const formatArrival = (date: string) =>
  new Intl.DateTimeFormat("ko-KR", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(time(date));
