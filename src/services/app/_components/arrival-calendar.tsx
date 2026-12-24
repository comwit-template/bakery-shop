"use client";
import { ko } from "react-day-picker/locale";
import { Calendar } from "@/lib/components/ui/calendar";
import {
  arrivalProblem,
  arrivalRange,
  type GiftSettings,
} from "@/lib/commerce";

// 달력은 보는 사람의 시간대로 날짜를 만든다. 시각을 버리고 연·월·일만 주고받는다.
const toDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};
const toValue = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");

/** 희망 도착일 달력. 지난 날, 준비하는 날, 쉬는 날은 눌리지 않는다. */
export function ArrivalCalendar({
  settings,
  today,
  value,
  onChange,
}: {
  settings: GiftSettings;
  today: string;
  value: string | null;
  onChange(date: string): void;
}) {
  const range = arrivalRange(settings, today);
  if (!range)
    return (
      <p className="bh-note">
        지금은 고를 수 있는 날이 없어요. 며칠 뒤에 다시 확인해 주세요.
      </p>
    );
  return (
    <Calendar
      mode="single"
      locale={ko}
      className="bh-calendar"
      showOutsideDays={false}
      today={toDate(today)}
      defaultMonth={toDate(value ?? range.first)}
      startMonth={toDate(range.first)}
      endMonth={toDate(range.last)}
      selected={value ? toDate(value) : undefined}
      disabled={(date) =>
        arrivalProblem(settings, toValue(date), today) !== null
      }
      onSelect={(date) => date && onChange(toValue(date))}
    />
  );
}
