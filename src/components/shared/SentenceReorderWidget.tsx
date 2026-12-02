"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { LanguageCode } from "@/types";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  GripVertical,
  RotateCcw,
  Trash2,
  Undo2,
  XCircle,
  ArrowLeft,
  ArrowRight,
  Send,
} from "lucide-react";

export interface SentenceReorderFeedback {
  isCorrect: boolean;
  canonicalAnswer: string;
  acceptedVariants?: string[];
  explanationVi?: string;
}

export interface SentenceReorderWidgetProps {
  /** Unique key per question (resets internal history cleanly when question changes) */
  questionId: string;
  /** Word/phrase tiles available for ordering */
  tokens: string[];
  /** Current value as assembled string (controlled/synced with parent state) */
  value?: string;
  /** Language code for join separator (`de` -> space, `zh` -> no space unless custom) */
  languageCode: LanguageCode;
  /** Optional custom separator (e.g., " | " for dialogue_order) */
  joinSeparator?: string;
  /** Prefix each placed tile with 1., 2., ... (useful for dialogue ordering) */
  numbered?: boolean;
  /** Disable editing (e.g., after submission) */
  disabled?: boolean;
  /** Fired whenever the ordered sentence changes */
  onChange?: (assembledValue: string, orderedTokens: string[]) => void;
  /** Optional standalone submit handler (used in Practice / GameZone) */
  onSubmit?: (assembledValue: string, orderedTokens: string[]) => void;
  submitLabel?: string;
  /** Optional post-submission feedback & grammar explanation */
  feedback?: SentenceReorderFeedback | null;
}

interface TileItem {
  id: string;
  text: string;
}

function hydrateSelectedIdsFromValue(
  tiles: TileItem[],
  value: string | undefined,
  joinSeparator: string,
  languageCode: LanguageCode
): string[] {
  if (!value || !value.trim()) return [];
  const remaining = [...tiles];
  const selected: string[] = [];

  if (joinSeparator === " | ") {
    const parts = value.split(" | ").map((p) => p.trim()).filter(Boolean);
    for (const part of parts) {
      const idx = remaining.findIndex((t) => t.text === part);
      if (idx !== -1) {
        selected.push(remaining[idx].id);
        remaining.splice(idx, 1);
      }
    }
    return selected;
  }

  if (languageCode === "zh" && joinSeparator === "") {
    let cursor = value.trim();
    while (cursor.length > 0 && remaining.length > 0) {
      const idx = remaining.findIndex((t) => cursor.startsWith(t.text));
      if (idx === -1) break;
      selected.push(remaining[idx].id);
      cursor = cursor.slice(remaining[idx].text.length).trimStart();
      remaining.splice(idx, 1);
    }
    return selected;
  }

  // Space-separated (German or spaced tokens) — greedy longest match
  const rawParts = value.trim().split(/\s+/).filter(Boolean);
  let i = 0;
  while (i < rawParts.length && remaining.length > 0) {
    let matchedIdx = -1;
    let matchedLen = 0;
    for (let r = 0; r < remaining.length; r++) {
      const tileWords = remaining[r].text.trim().split(/\s+/);
      if (tileWords.length > matchedLen && i + tileWords.length <= rawParts.length) {
        const slice = rawParts.slice(i, i + tileWords.length).join(" ");
        if (slice.toLowerCase() === remaining[r].text.trim().toLowerCase()) {
          matchedIdx = r;
          matchedLen = tileWords.length;
        }
      }
    }
    if (matchedIdx !== -1) {
      selected.push(remaining[matchedIdx].id);
      remaining.splice(matchedIdx, 1);
      i += matchedLen;
    } else {
      i += 1;
    }
  }

  return selected;
}

export function SentenceReorderWidget({
  questionId,
  tokens,
  value,
  languageCode,
  joinSeparator,
  numbered = false,
  disabled = false,
  onChange,
  onSubmit,
  submitLabel = "Nộp đáp án",
  feedback = null,
}: SentenceReorderWidgetProps) {
  const effectiveSeparator =
    joinSeparator !== undefined ? joinSeparator : languageCode === "zh" ? "" : " ";

  const tiles: TileItem[] = useMemo(
    () =>
      tokens.map((text, idx) => ({
        id: `${questionId}__tile_${idx}`,
        text,
      })),
    [questionId, tokens]
  );

  const tileById = useMemo(() => {
    const map = new Map<string, TileItem>();
    for (const t of tiles) map.set(t.id, t);
    return map;
  }, [tiles]);

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    hydrateSelectedIdsFromValue(tiles, value, effectiveSeparator, languageCode)
  );
  const [history, setHistory] = useState<string[][]>([]);
  const [draggedTileId, setDraggedTileId] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isDraggingOverZone, setIsDraggingOverZone] = useState(false);

  const prevQuestionIdRef = useRef(questionId);
  const lastEmittedValueRef = useRef<string | undefined>(value);

  // Sync when switching question or when external value changes (e.g., exam draft restore)
  useEffect(() => {
    const questionChanged = prevQuestionIdRef.current !== questionId;
    if (questionChanged) {
      prevQuestionIdRef.current = questionId;
      const hydrated = hydrateSelectedIdsFromValue(
        tiles,
        value,
        effectiveSeparator,
        languageCode
      );
      setSelectedIds(hydrated);
      setHistory([]);
      lastEmittedValueRef.current = value;
      return;
    }

    if (value !== undefined && value !== lastEmittedValueRef.current) {
      const hydrated = hydrateSelectedIdsFromValue(
        tiles,
        value,
        effectiveSeparator,
        languageCode
      );
      setSelectedIds(hydrated);
      lastEmittedValueRef.current = value;
    }
  }, [questionId, tiles, value, effectiveSeparator, languageCode]);

  const orderedTokens = useMemo(
    () =>
      selectedIds
        .map((id) => tileById.get(id)?.text)
        .filter((t): t is string => Boolean(t)),
    [selectedIds, tileById]
  );

  const assembledValue = useMemo(
    () => orderedTokens.join(effectiveSeparator),
    [orderedTokens, effectiveSeparator]
  );

  const availableTiles = useMemo(
    () => tiles.filter((t) => !selectedIds.includes(t.id)),
    [tiles, selectedIds]
  );

  const commitSelection = (nextIds: string[]) => {
    if (disabled) return;
    setHistory((prev) => [...prev.slice(-24), selectedIds]);
    setSelectedIds(nextIds);
    const nextTokens = nextIds
      .map((id) => tileById.get(id)?.text)
      .filter((t): t is string => Boolean(t));
    const nextValue = nextTokens.join(effectiveSeparator);
    lastEmittedValueRef.current = nextValue;
    onChange?.(nextValue, nextTokens);
  };

  const handleAddTile = (tileId: string, insertIndex?: number) => {
    if (disabled || selectedIds.includes(tileId)) return;
    const next = [...selectedIds];
    if (insertIndex !== undefined && insertIndex >= 0 && insertIndex <= next.length) {
      next.splice(insertIndex, 0, tileId);
    } else {
      next.push(tileId);
    }
    commitSelection(next);
  };

  const handleRemoveTile = (tileId: string) => {
    if (disabled) return;
    const next = selectedIds.filter((id) => id !== tileId);
    if (next.length !== selectedIds.length) {
      commitSelection(next);
    }
  };

  const handleMoveTile = (fromIndex: number, toIndex: number) => {
    if (disabled) return;
    if (
      fromIndex < 0 ||
      fromIndex >= selectedIds.length ||
      toIndex < 0 ||
      toIndex >= selectedIds.length ||
      fromIndex === toIndex
    ) {
      return;
    }
    const next = [...selectedIds];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    commitSelection(next);
  };

  const handleUndo = () => {
    if (disabled || history.length === 0) return;
    const prevIds = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setSelectedIds(prevIds);
    const nextTokens = prevIds
      .map((id) => tileById.get(id)?.text)
      .filter((t): t is string => Boolean(t));
    const nextValue = nextTokens.join(effectiveSeparator);
    lastEmittedValueRef.current = nextValue;
    onChange?.(nextValue, nextTokens);
  };

  const handleClear = () => {
    if (disabled || selectedIds.length === 0) return;
    commitSelection([]);
  };

  const handleReset = () => {
    if (disabled) return;
    setHistory([]);
    setSelectedIds([]);
    lastEmittedValueRef.current = "";
    onChange?.("", []);
  };

  const handleDragStart = (e: React.DragEvent, tileId: string) => {
    if (disabled) return;
    setDraggedTileId(tileId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", tileId);
  };

  const handleDragEnd = () => {
    setDraggedTileId(null);
    setDragOverIndex(null);
    setIsDraggingOverZone(false);
  };

  const handleDropOnAnswerZone = (e: React.DragEvent, targetIndex?: number) => {
    e.preventDefault();
    if (disabled) return;
    const tileId = draggedTileId || e.dataTransfer.getData("text/plain");
    if (!tileId || !tileById.has(tileId)) {
      handleDragEnd();
      return;
    }

    const existingIdx = selectedIds.indexOf(tileId);
    if (existingIdx !== -1) {
      const dest = targetIndex !== undefined ? targetIndex : selectedIds.length - 1;
      handleMoveTile(existingIdx, dest);
    } else {
      handleAddTile(tileId, targetIndex);
    }
    handleDragEnd();
  };

  const handleDropOnBank = (e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    const tileId = draggedTileId || e.dataTransfer.getData("text/plain");
    if (tileId && selectedIds.includes(tileId)) {
      handleRemoveTile(tileId);
    }
    handleDragEnd();
  };

  const handleAnswerTileKeyDown = (e: React.KeyboardEvent, idx: number, tileId: string) => {
    if (disabled) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleMoveTile(idx, Math.max(0, idx - 1));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleMoveTile(idx, Math.min(selectedIds.length - 1, idx + 1));
    } else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      handleRemoveTile(tileId);
    }
  };

  if (tiles.length === 0) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800"
      >
        Dữ liệu thẻ từ cho câu hỏi sắp xếp này đang thiếu. Vui lòng báo quản trị viên kiểm tra lại ngân hàng câu hỏi.
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="sentence-reorder-widget">
      {/* 1. ANSWER ASSEMBLY ZONE */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
            Câu bạn đang ghép ({selectedIds.length}/{tiles.length} thẻ)
          </span>
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            Kéo thả hoặc bấm chọn · Dùng phím ← / → để đổi vị trí
          </span>
        </div>

        <div
          role="list"
          aria-label="Vùng ghép câu trả lời"
          data-testid="sentence-answer-zone"
          onDragOver={(e) => {
            if (disabled) return;
            e.preventDefault();
            setIsDraggingOverZone(true);
          }}
          onDragLeave={() => setIsDraggingOverZone(false)}
          onDrop={(e) => handleDropOnAnswerZone(e)}
          className={`min-h-[76px] rounded-2xl border-2 border-dashed p-3.5 flex flex-wrap items-center gap-2 transition-colors ${
            isDraggingOverZone
              ? "border-primary bg-indigo-50/70"
              : selectedIds.length > 0
                ? "border-indigo-300 bg-indigo-50/30"
                : "border-slate-300 bg-slate-50/70"
          }`}
        >
          {selectedIds.length === 0 ? (
            <span className="text-xs text-slate-400 italic">
              Bấm hoặc kéo các thẻ từ bên dưới vào đây theo đúng trật tự ngữ pháp...
            </span>
          ) : (
            selectedIds.map((tileId, idx) => {
              const tile = tileById.get(tileId);
              if (!tile) return null;
              const isDropTarget = dragOverIndex === idx;
              return (
                <div
                  key={tile.id}
                  role="listitem"
                  draggable={!disabled}
                  onDragStart={(e) => handleDragStart(e, tile.id)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => {
                    if (disabled) return;
                    e.preventDefault();
                    e.stopPropagation();
                    setDragOverIndex(idx);
                  }}
                  onDrop={(e) => {
                    e.stopPropagation();
                    handleDropOnAnswerZone(e, idx);
                  }}
                  className={`inline-flex items-center gap-1 rounded-xl border px-2 py-1.5 shadow-sm transition-all ${
                    isDropTarget
                      ? "border-primary ring-2 ring-primary/30 bg-indigo-100"
                      : "border-primary/40 bg-primary text-white"
                  } ${disabled ? "opacity-90" : ""}`}
                >
                  {!disabled && (
                    <GripVertical
                      className="h-3.5 w-3.5 opacity-60 cursor-grab shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleRemoveTile(tile.id)}
                    onKeyDown={(e) => handleAnswerTileKeyDown(e, idx, tile.id)}
                    aria-label={`Thẻ ${idx + 1}: ${tile.text}. Nhấn để bỏ chọn hoặc dùng phím mũi tên trái phải để di chuyển`}
                    data-testid={`answer-tile-${idx}`}
                    className="px-1.5 py-0.5 text-xs sm:text-sm font-bold text-left focus:outline-none focus-visible:underline disabled:cursor-default"
                  >
                    {numbered ? `${idx + 1}. ` : ""}
                    {tile.text}
                  </button>
                  {!disabled && selectedIds.length > 1 && (
                    <span className="inline-flex items-center gap-0.5 ml-0.5 border-l border-white/25 pl-1">
                      <button
                        type="button"
                        onClick={() => handleMoveTile(idx, idx - 1)}
                        disabled={idx === 0}
                        aria-label={`Di chuyển "${tile.text}" sang trái`}
                        className="p-0.5 rounded hover:bg-white/20 disabled:opacity-30"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveTile(idx, idx + 1)}
                        disabled={idx === selectedIds.length - 1}
                        aria-label={`Di chuyển "${tile.text}" sang phải`}
                        className="p-0.5 rounded hover:bg-white/20 disabled:opacity-30"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Live Sentence Preview */}
        {assembledValue && (
          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700 flex items-center justify-between gap-2">
            <span>
              <span className="font-semibold text-slate-500 mr-1.5">Xem trước:</span>
              <span className="font-bold text-slate-900" data-testid="sentence-preview">
                {assembledValue}
              </span>
            </span>
          </div>
        )}
      </div>

      {/* 2. AVAILABLE WORD BANK */}
      <div
        className="space-y-2"
        onDragOver={(e) => {
          if (disabled) return;
          e.preventDefault();
        }}
        onDrop={handleDropOnBank}
      >
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-slate-500">
          <span>Mảnh ghép từ vựng ({availableTiles.length} còn lại)</span>
        </div>

        <div
          role="list"
          aria-label="Kho thẻ từ có sẵn"
          data-testid="sentence-word-bank"
          className="flex flex-wrap gap-2 min-h-[48px] rounded-xl border border-slate-200 bg-white p-3"
        >
          {availableTiles.length === 0 ? (
            <span className="text-xs text-emerald-700 font-medium">
              Bạn đã sử dụng hết tất cả các thẻ từ. Hãy kiểm tra lại trật tự trước khi nộp nhé!
            </span>
          ) : (
            availableTiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                role="listitem"
                disabled={disabled}
                draggable={!disabled}
                onDragStart={(e) => handleDragStart(e, tile.id)}
                onDragEnd={handleDragEnd}
                onClick={() => handleAddTile(tile.id)}
                data-testid={`bank-tile-${tile.text}`}
                aria-label={`Thêm thẻ "${tile.text}" vào câu`}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:border-primary hover:bg-indigo-50 hover:text-primary text-slate-800 font-bold text-xs sm:text-sm shadow-2xs transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {tile.text}
              </button>
            ))
          )}
        </div>
      </div>

      {/* 3. ACTION CONTROLS: UNDO / CLEAR / RESET / OPTIONAL SUBMIT */}
      {!disabled && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {onSubmit && (
            <Button
              type="button"
              size="sm"
              disabled={selectedIds.length === 0}
              onClick={() => onSubmit(assembledValue, orderedTokens)}
              data-testid="sentence-submit-btn"
              className="gap-1.5 text-xs font-bold"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitLabel}</span>
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={history.length === 0}
            onClick={handleUndo}
            data-testid="sentence-undo-btn"
            className="gap-1.5 text-xs"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span>Hoàn tác</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={selectedIds.length === 0}
            onClick={handleClear}
            data-testid="sentence-clear-btn"
            className="gap-1.5 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Xóa hết</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={selectedIds.length === 0 && history.length === 0}
            onClick={handleReset}
            data-testid="sentence-reset-btn"
            className="gap-1.5 text-xs text-slate-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Làm lại</span>
          </Button>
        </div>
      )}

      {/* 4. OPTIONAL INLINE FEEDBACK & GRAMMAR EXPLANATION */}
      {feedback && (
        <div
          role="status"
          data-testid="sentence-feedback-banner"
          className={`rounded-xl border p-4 space-y-2 text-xs leading-relaxed ${
            feedback.isCorrect
              ? "border-emerald-200 bg-emerald-50 text-emerald-950"
              : "border-rose-200 bg-rose-50 text-rose-950"
          }`}
        >
          <div className="flex items-center gap-2 font-bold">
            {feedback.isCorrect ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Chính xác! Trật tự câu đạt chuẩn ngữ pháp.</span>
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                <span>Chưa chính xác. Hãy xem lại trật tự đúng bên dưới:</span>
              </>
            )}
          </div>
          <div>
            <span className="font-semibold">Đáp án chuẩn: </span>
            <span className="font-bold">{feedback.canonicalAnswer}</span>
          </div>
          {feedback.acceptedVariants && feedback.acceptedVariants.length > 1 && (
            <div>
              <span className="font-semibold">Các cách sắp xếp đúng ngữ pháp được chấp nhận: </span>
              <span>{feedback.acceptedVariants.join("  •  ")}</span>
            </div>
          )}
          {feedback.explanationVi && (
            <p className="text-slate-700">{feedback.explanationVi}</p>
          )}
        </div>
      )}
    </div>
  );
}
