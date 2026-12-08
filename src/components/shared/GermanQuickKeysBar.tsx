"use client";

import { Keyboard } from "lucide-react";
import { cn } from "@/lib/utils";

const GERMAN_CHARS = ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"] as const;

interface GermanQuickKeysBarProps {
  onInsertChar: (char: string) => void;
  className?: string;
  compact?: boolean;
}

export function GermanQuickKeysBar({
  onInsertChar,
  className,
  compact = false,
}: GermanQuickKeysBarProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5",
        compact ? "text-[11px]" : "text-xs",
        className
      )}
      role="group"
      aria-label="Phím nhanh ký tự tiếng Đức"
    >
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mr-0.5">
        <Keyboard className="h-3 w-3" aria-hidden="true" />
        <span className="hidden sm:inline">Gõ nhanh:</span>
      </span>
      {GERMAN_CHARS.map((char) => (
        <button
          key={char}
          type="button"
          onClick={() => onInsertChar(char)}
          aria-label={`Chèn ký tự ${char}`}
          className={cn(
            "inline-flex items-center justify-center rounded-lg border border-border bg-card font-bold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-primary active:scale-95",
            compact ? "h-6 min-w-[26px] px-1.5 text-[11px]" : "h-7 min-w-[30px] px-2 text-xs"
          )}
        >
          {char}
        </button>
      ))}
    </div>
  );
}
