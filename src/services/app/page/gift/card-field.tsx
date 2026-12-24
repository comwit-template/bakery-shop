"use client";
import { MESSAGE_LIMIT } from "@/lib/commerce";
import { Button } from "@/lib/components/ui/button";
import { Textarea } from "@/lib/components/ui/textarea";

/** 카드 문구. 예시를 누르면 그대로 들어가고 이어서 고칠 수 있다. */
export function CardField({
  value,
  phrases,
  onChange,
}: {
  value: string;
  phrases: string[];
  onChange(value: string): void;
}) {
  return (
    <div className="bh-message">
      <div>
        <Textarea
          aria-label="카드 문구"
          placeholder="적지 않으면 빈 카드를 넣어 드려요."
          rows={3}
          maxLength={MESSAGE_LIMIT}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <small>
          {value.length}/{MESSAGE_LIMIT}
        </small>
      </div>
      {phrases.length > 0 && (
        <ul aria-label="문구 예시">
          {phrases.map((phrase) => (
            <li key={phrase}>
              <Button
                variant="plain"
                size="none"
                aria-pressed={value === phrase}
                onClick={() => onChange(phrase)}
              >
                {phrase}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
