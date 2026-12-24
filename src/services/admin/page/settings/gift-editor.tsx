"use client";
import { useState } from "react";
import { ko } from "react-day-picker/locale";
import {
  arrivalRange,
  formatArrival,
  giftSettingsSchema,
  koreaToday,
  type GiftSettings,
} from "@/lib/commerce";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { Calendar } from "@/lib/components/ui/calendar";
import { Textarea } from "@/lib/components/ui/textarea";
import { TextField } from "@/lib/components/ui/text-field";
import { QuantityStepper } from "@/lib/components/quantity-stepper";
import { useGiftSettings } from "@/services/admin/state/gift";
import { AdminPage, AdminSection } from "@/services/admin/_components";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const toDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};
const toValue = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");

/** 쉬는 날, 준비 일수, 카드 예시. 손님이 고르는 달력과 주문 검증이 함께 쓴다. */
export function GiftEditor() {
  const state = useGiftSettings((s) => ({
    data: s.data.load(),
    actions: s.actions,
  }));
  if (state.data.isError)
    return (
      <Alert tone="destructive">
        선물 상자 설정을 불러오지 못했습니다.
        <Button onClick={() => void state.actions.refresh()}>다시 시도</Button>
      </Alert>
    );
  if (!state.data.data) return null;
  return (
    <Editor key={JSON.stringify(state.data.data)} initial={state.data.data} />
  );
}

function Editor({ initial }: { initial: GiftSettings }) {
  const [draft, setDraft] = useState(initial);
  const [phrases, setPhrases] = useState(initial.phrases.join("\n"));
  const { busy, error, actions } = useGiftSettings((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const update = (patch: Partial<GiftSettings>) =>
    setDraft({ ...draft, ...patch });
  const today = koreaToday();
  const range = arrivalRange(draft, today);
  const parsed = giftSettingsSchema.safeParse({
    ...draft,
    phrases: phrases.split("\n").filter((line) => line.trim()),
  });
  return (
    <AdminPage width="4xl">
      <AdminSection title="선물 상자 · 도착일">
        <p className="text-body text-soft-foreground">
          {range
            ? `지금 주문하면 ${formatArrival(range.first)}부터 받을 수 있어요.`
            : "지금은 고를 수 있는 도착일이 없어요. 쉬는 날을 줄여 주세요."}
        </p>
        <div className="grid gap-8 sm:grid-cols-2">
          <div className="space-y-6">
            <fieldset disabled={busy}>
              <legend className="mb-2 text-label">쉬는 요일</legend>
              <div className="flex gap-1.5">
                {WEEKDAYS.map((name, day) => {
                  const closed = draft.closedWeekdays.includes(day);
                  return (
                    <Button
                      key={name}
                      type="button"
                      size="icon"
                      variant={closed ? "default" : "outline"}
                      aria-pressed={closed}
                      // 적어도 하루는 문을 연다.
                      disabled={!closed && draft.closedWeekdays.length >= 6}
                      onClick={() =>
                        update({
                          closedWeekdays: closed
                            ? draft.closedWeekdays.filter((d) => d !== day)
                            : [...draft.closedWeekdays, day].sort(),
                        })
                      }
                    >
                      {name}
                    </Button>
                  );
                })}
              </div>
            </fieldset>
            <div className="flex items-center justify-between gap-4">
              <span className="text-body">
                굽고 포장하는 날
                <small className="block text-caption text-muted-foreground">
                  쉬는 날은 세지 않아요
                </small>
              </span>
              <QuantityStepper
                label="준비 일수"
                min={0}
                max={30}
                value={draft.prepDays}
                disabled={busy}
                onChange={(prepDays) => update({ prepDays })}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-body">
                며칠 뒤까지 예약받을지
                <small className="block text-caption text-muted-foreground">
                  14일부터 120일까지
                </small>
              </span>
              <QuantityStepper
                label="예약 기간"
                min={14}
                max={120}
                value={draft.maxDays}
                disabled={busy}
                onChange={(maxDays) => update({ maxDays })}
              />
            </div>
            <TextField
              label="카드 문구 예시"
              helperText="한 줄에 하나씩, 여덟 개까지 적어 주세요. 한 줄은 60자까지예요."
            >
              <Textarea
                rows={5}
                value={phrases}
                disabled={busy}
                onChange={(event) => setPhrases(event.target.value)}
              />
            </TextField>
          </div>
          <div>
            <p className="text-label">따로 쉬는 날</p>
            <p className="text-caption text-muted-foreground">
              날짜를 누르면 쉬는 날이 돼요. 지금 {draft.closedDates.length}일을
              골랐어요.
            </p>
            <Calendar
              mode="multiple"
              locale={ko}
              showOutsideDays={false}
              className="bh-calendar mt-3"
              startMonth={toDate(today)}
              today={toDate(today)}
              max={100}
              selected={draft.closedDates.map(toDate)}
              disabled={{ dayOfWeek: draft.closedWeekdays }}
              onSelect={(dates) =>
                update({ closedDates: (dates ?? []).map(toValue).sort() })
              }
            />
          </div>
        </div>
        {!parsed.success && (
          <Alert tone="warning">카드 문구의 개수와 길이를 확인해 주세요.</Alert>
        )}
        {error && <Alert tone="destructive">{error}</Alert>}
        <Button
          disabled={busy || !parsed.success}
          onClick={() => parsed.success && void actions.save(parsed.data)}
        >
          {busy ? "저장 중…" : "선물 상자 설정 저장"}
        </Button>
      </AdminSection>
    </AdminPage>
  );
}
