"use client";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/lib/components/ui/button";

/** 수량 고르기. 누를 때마다 바로 바뀐다. */
export function QuantityStepper({
  label,
  value,
  min = 1,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max: number;
  disabled?: boolean;
  onChange(value: number): void;
}) {
  return (
    <div className="bh-stepper" role="group" aria-label={label}>
      <Button
        variant="plain"
        size="none"
        aria-label={`${label} 줄이기`}
        disabled={disabled || value <= min}
        // 재고가 줄어 지금 수량을 살 수 없으면 살 수 있는 만큼으로 내린다.
        onClick={() => onChange(Math.max(min, Math.min(value - 1, max)))}
      >
        <Minus aria-hidden="true" />
      </Button>
      <output aria-live="polite">{value}</output>
      <Button
        variant="plain"
        size="none"
        aria-label={`${label} 늘리기`}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  );
}
