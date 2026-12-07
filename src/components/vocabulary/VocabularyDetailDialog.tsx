"use client";

import { Bookmark, CheckCircle2, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import {
  formatPartOfSpeechVi,
  formatSourceDocLabel,
  getDisplayPronunciation,
} from "@/lib/vocabulary/vocabulary-ui-helpers";
import type { LanguageCode, VocabularyItem } from "@/types";

interface VocabularyDetailDialogProps {
  item: VocabularyItem | null;
  activeLanguage: LanguageCode;
  chineseScript: "simplified" | "traditional";
  isBookmarked: boolean;
  isMastered: boolean;
  onClose: () => void;
  onToggleBookmark: (id: string) => void;
  onToggleMastered: (id: string) => void;
}

export function VocabularyDetailDialog({
  item,
  activeLanguage,
  chineseScript,
  isBookmarked,
  isMastered,
  onClose,
  onToggleBookmark,
  onToggleMastered,
}: VocabularyDetailDialogProps) {
  const displayWord =
    activeLanguage === "zh"
      ? chineseScript === "traditional"
        ? item?.zhTraditional || item?.word
        : item?.zhSimplified || item?.word
      : item?.word;

  const pronunciation = getDisplayPronunciation(item);
  const posLabel = formatPartOfSpeechVi(item?.partOfSpeech);

  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {item?.deArticle && (
                <Badge
                  className={`text-xs px-2 py-0.5 uppercase font-extrabold ${
                    item.deArticle === "der"
                      ? "bg-blue-100 text-blue-800 border-blue-300"
                      : item.deArticle === "die"
                        ? "bg-rose-100 text-rose-800 border-rose-300"
                        : "bg-emerald-100 text-emerald-800 border-emerald-300"
                  }`}
                >
                  {item.deArticle} (Giống{" "}
                  {item.deArticle === "der"
                    ? "Đực"
                    : item.deArticle === "die"
                      ? "Cái"
                      : "Trung"}
                  )
                </Badge>
              )}
              <DialogTitle className="text-2xl font-bold text-slate-900">
                {displayWord}
              </DialogTitle>
              <AudioPronounceButton
                text={displayWord || ""}
                language={activeLanguage}
                variant={chineseScript === "traditional" ? "taiwan" : "standard"}
                size="sm"
              />
            </div>
            <div className="flex items-center gap-1.5">
              {posLabel && (
                <Badge variant="secondary" className="text-[11px]">
                  {posLabel}
                </Badge>
              )}
              <Badge variant="outline" className="text-xs">
                {item?.levelCode}
              </Badge>
            </div>
          </div>
          {pronunciation && (
            <p className="text-sm font-mono text-slate-500">
              {item?.languageCode === "de" ? "IPA: " : "Pinyin: "}
              {pronunciation}
            </p>
          )}
          {item?.languageCode === "zh" &&
            item.zhSimplified &&
            item.zhTraditional &&
            item.zhSimplified !== item.zhTraditional && (
              <p className="text-xs text-slate-500">
                Giản thể:{" "}
                <span className="font-semibold text-slate-800">
                  {item.zhSimplified}
                </span>
                {" · "}
                Phồn thể:{" "}
                <span className="font-semibold text-slate-800">
                  {item.zhTraditional}
                </span>
              </p>
            )}
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          <div className="p-3 bg-primary/5 rounded-xl border border-primary/20">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
              Nghĩa tiếng Việt
            </span>
            <p className="text-base font-bold text-primary">
              {item?.translationVi}
            </p>
          </div>

          {item?.dePlural && (
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg">
              <span className="text-slate-500 font-medium">Dạng số nhiều:</span>
              <span className="font-bold text-slate-800">{item.dePlural}</span>
            </div>
          )}

          {item?.deVerbForms && (
            <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-indigo-800 block">
                Biến đổi động từ tiếng Đức (Konjugation &amp; Perfekt)
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {item.deVerbForms.present3rd && (
                  <div>
                    <span className="text-slate-500">Hiện tại (er/sie): </span>
                    <span className="font-bold text-slate-900">
                      {item.deVerbForms.present3rd}
                    </span>
                  </div>
                )}
                {item.deVerbForms.preterite && (
                  <div>
                    <span className="text-slate-500">Präteritum: </span>
                    <span className="font-bold text-slate-900">
                      {item.deVerbForms.preterite}
                    </span>
                  </div>
                )}
                {item.deVerbForms.partizip2 && (
                  <div>
                    <span className="text-slate-500">Partizip II: </span>
                    <span className="font-bold text-primary">
                      {item.deVerbForms.auxiliary
                        ? `${item.deVerbForms.auxiliary} `
                        : ""}
                      {item.deVerbForms.partizip2}
                    </span>
                  </div>
                )}
                {item.deVerbForms.prepositionCase && (
                  <div>
                    <span className="text-slate-500">Giới từ &amp; Cách: </span>
                    <span className="font-bold text-slate-900">
                      {item.deVerbForms.prepositionCase}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {item?.zhClassifier && (
            <div className="flex items-center justify-between p-2.5 bg-red-50/50 border border-red-100 rounded-lg">
              <span className="text-slate-600 font-medium">
                Lượng từ đi kèm (量词):
              </span>
              <span className="font-bold text-red-800">
                {item.zhClassifier}
              </span>
            </div>
          )}

          {item?.deCollocation && (
            <div className="p-2.5 bg-slate-50 rounded-lg space-y-1">
              <span className="text-slate-500 font-medium block">
                Cụm từ thông dụng (Collocation):
              </span>
              <span className="font-semibold text-slate-800">
                {item.deCollocation}
              </span>
            </div>
          )}

          {item?.relatedWords &&
            ((item.relatedWords.synonyms?.length ?? 0) > 0 ||
              (item.relatedWords.antonyms?.length ?? 0) > 0 ||
              (item.relatedWords.collocations?.length ?? 0) > 0) && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">
                  Mạng từ liên quan
                </span>
                {item.relatedWords.synonyms &&
                  item.relatedWords.synonyms.length > 0 && (
                    <p>
                      <span className="text-slate-500">Đồng nghĩa: </span>
                      <span className="font-semibold text-slate-800">
                        {item.relatedWords.synonyms.join(", ")}
                      </span>
                    </p>
                  )}
                {item.relatedWords.antonyms &&
                  item.relatedWords.antonyms.length > 0 && (
                    <p>
                      <span className="text-slate-500">Trái nghĩa: </span>
                      <span className="font-semibold text-slate-800">
                        {item.relatedWords.antonyms.join(", ")}
                      </span>
                    </p>
                  )}
                {item.relatedWords.collocations &&
                  item.relatedWords.collocations.length > 0 && (
                    <p>
                      <span className="text-slate-500">Cụm hay dùng: </span>
                      <span className="font-semibold text-slate-800">
                        {item.relatedWords.collocations.join(" · ")}
                      </span>
                    </p>
                  )}
              </div>
            )}

          {item?.additionalMeanings && item.additionalMeanings.length > 0 && (
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-amber-800 block">
                {item.languageCode === "zh"
                  ? "Đa âm tự (多音字) & Cách đọc theo ngữ cảnh"
                  : "Nghĩa mở rộng & Ngữ cảnh sử dụng"}
              </span>
              <ul className="space-y-1 text-xs text-amber-950 list-disc pl-4">
                {item.additionalMeanings.map((entry, idx) => (
                  <li key={idx}>{entry}</li>
                ))}
              </ul>
            </div>
          )}

          {item?.exampleSentence && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Ví dụ minh họa ngữ cảnh
              </span>
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-slate-900">
                  {item.exampleSentence}
                </p>
                <AudioPronounceButton
                  text={item.exampleSentence}
                  language={activeLanguage}
                  variant={
                    chineseScript === "traditional" ? "taiwan" : "standard"
                  }
                  size="xs"
                />
              </div>
              {item.zhExamplePinyin && (
                <p className="text-[11px] font-mono text-slate-500">
                  {item.zhExamplePinyin}
                </p>
              )}
              {item.exampleTranslationVi && (
                <p className="text-xs text-slate-600">
                  {item.exampleTranslationVi}
                </p>
              )}
            </div>
          )}

          <div className="p-3 bg-slate-100/70 rounded-xl text-[11px] space-y-1 text-slate-600 border border-slate-200">
            <div className="flex items-center gap-1.5 font-bold text-slate-700">
              <FileText className="h-3.5 w-3.5 text-primary" />
              <span>Hồ sơ xuất xứ &amp; Nguồn học liệu</span>
            </div>
            <p>
              <span className="text-slate-400">Tài liệu: </span>
              <span className="font-medium text-slate-800">
                {formatSourceDocLabel(item?.sourceDocId)}
              </span>
            </p>
            {item?.zhZhuyin && (
              <p>
                <span className="text-slate-400">
                  Chú âm Zhuyin (Bopomofo):{" "}
                </span>
                <span className="font-semibold text-slate-800">
                  {item.zhZhuyin}
                </span>
              </p>
            )}
            {item?.sourcePage && (
              <p>
                <span className="text-slate-400">Trang tài liệu gốc: </span>
                <span className="font-semibold text-slate-800">
                  Trang {item.sourcePage}
                </span>
                {item.zhHskOrder && (
                  <span> · Thứ tự chuẩn HSK #{item.zhHskOrder}</span>
                )}
              </p>
            )}
            {item?.topic && (
              <p>
                <span className="text-slate-400">Chủ đề phân loại: </span>
                <span className="font-medium text-slate-800">{item.topic}</span>
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            <Button
              variant={isBookmarked ? "default" : "outline"}
              size="sm"
              onClick={() => item && onToggleBookmark(item.id)}
              className="gap-1.5 text-xs font-semibold flex-1"
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{isBookmarked ? "Đã lưu sổ tay" : "Lưu vào sổ tay"}</span>
            </Button>

            <Button
              variant={isMastered ? "default" : "outline"}
              size="sm"
              onClick={() => item && onToggleMastered(item.id)}
              className="gap-1.5 text-xs font-semibold flex-1"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>{isMastered ? "Đã thuộc" : "Đánh dấu đã thuộc"}</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
