"use client";
import { useRef } from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import type { ImageAsset } from "@/lib/image";
import { useImageUpload } from "./use-image-upload";

/** 단추로 파일을 고르면 바로 올리고 결과를 넘겨준다. 브라우저의 기본 파일 칸은 보이지 않는다. */
export function ImageField({
  label,
  helperText,
  disabled,
  onImage,
}: {
  label: string;
  helperText?: string;
  disabled?: boolean;
  onImage(image: ImageAsset): void;
}) {
  const { busy, upload } = useImageUpload();
  const picker = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-2">
      <p className="text-label">{label}</p>
      <Button
        type="button"
        variant="outline"
        disabled={disabled || busy}
        aria-label={`${label}, 사진 고르기`}
        onClick={() => picker.current?.click()}
      >
        <ImagePlus aria-hidden="true" />
        {busy ? "올리는 중…" : "사진 고르기"}
      </Button>
      <Input
        ref={picker}
        bare
        hidden
        type="file"
        accept="image/png,image/jpeg,image/webp"
        aria-label={label}
        disabled={disabled || busy}
        onChange={async (event) => {
          const input = event.currentTarget;
          const file = input.files?.[0];
          const image = file ? await upload(file) : null;
          input.value = "";
          if (image) onImage(image);
        }}
      />
      {helperText && (
        <p className="text-caption text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
}
