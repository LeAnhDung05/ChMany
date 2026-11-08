"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Image, Upload, FileAudio, FileText, Trash2, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function AdminMediaPage() {
  const [files, setFiles] = useState([
    { id: "m1", name: "goethe_a1_hoeren_track1.mp3", type: "audio/mp3", size: "3.4 MB", date: "05/11/2026", category: "Bài thi nghe A1" },
    { id: "m2", name: "hsk1_listening_dialogue.mp3", type: "audio/mp3", size: "2.1 MB", date: "04/11/2026", category: "Bài thi nghe HSK1" },
    { id: "m3", name: "german_verbs_infographic.png", type: "image/png", size: "480 KB", date: "02/11/2026", category: "Ngữ pháp A1" },
    { id: "m4", name: "chinese_pinyin_tones_chart.jpg", type: "image/jpeg", size: "650 KB", date: "01/11/2026", category: "Phát âm HSK1" },
  ]);
  const [uploadNotice, setUploadNotice] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError("");
    setUploadNotice("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        headers: {
          "x-user-id": "user_admin_demo",
          "x-user-role": "admin",
        },
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Tải lên thất bại");
      }

      const sizeFormatted =
        file.size > 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.round(file.size / 1024)} KB`;

      const newFile = {
        id: `m_${Date.now()}`,
        name: json.fileName || file.name,
        type: file.type || "audio/mp3",
        size: sizeFormatted,
        date: new Date().toLocaleDateString("vi-VN"),
        category: json.category === "audio" ? "Tập tin âm thanh" : "Hình ảnh bài giảng",
      };

      setFiles([newFile, ...files]);
      setUploadNotice(`Tải lên tệp '${json.fileName}' thành công qua cổng bảo mật!`);
      setTimeout(() => setUploadNotice(""), 4000);
    } catch (err: any) {
      setUploadError(err.message || "Lỗi tải lên tệp tin");
      setTimeout(() => setUploadError(""), 5000);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = (id: string) => {
    setFiles(files.filter((f) => f.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Hidden real file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,image/*"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Kho Tài Nguyên & Media (Supabase Storage)
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Quản lý tập tin âm thanh MP3, hình ảnh minh họa bài giảng và tài liệu học tập qua API bảo mật.
          </p>
        </div>

        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="gap-2 text-xs font-semibold bg-purple-700 hover:bg-purple-800 text-white cursor-pointer"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Đang tải lên...</span>
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" />
              <span>Tải tệp lên</span>
            </>
          )}
        </Button>
      </div>

      {uploadNotice && (
        <div className="rounded-xl bg-emerald-50 p-3.5 text-xs text-emerald-800 border border-emerald-200 flex items-center gap-2 animate-in fade-in shadow-xs">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{uploadNotice}</span>
        </div>
      )}

      {uploadError && (
        <div className="rounded-xl bg-red-50 p-3.5 text-xs text-red-800 border border-red-200 flex items-center gap-2 animate-in fade-in shadow-xs">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
          <span className="font-semibold">{uploadError}</span>
        </div>
      )}

      {/* Files List */}
      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="p-4 px-6 border-b border-slate-100">
          <CardTitle className="text-sm font-bold text-slate-900">
            Danh sách tệp tin trong kho lưu trữ ({files.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-3.5 px-6 font-semibold">Tên tệp</th>
                  <th className="p-3.5 font-semibold">Định dạng</th>
                  <th className="p-3.5 font-semibold">Dung lượng</th>
                  <th className="p-3.5 font-semibold">Chuyên mục</th>
                  <th className="p-3.5 font-semibold">Ngày tải lên</th>
                  <th className="p-3.5 px-6 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {files.map((file) => (
                  <tr key={file.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-6 font-semibold text-slate-900 flex items-center gap-2">
                      {file.type.includes("audio") ? (
                        <FileAudio className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Image className="h-4 w-4 text-blue-600" />
                      )}
                      <span>{file.name}</span>
                    </td>
                    <td className="p-3.5 font-mono text-slate-500">{file.type}</td>
                    <td className="p-3.5 text-slate-600">{file.size}</td>
                    <td className="p-3.5">
                      <Badge variant="outline" className="text-[10px]">{file.category}</Badge>
                    </td>
                    <td className="p-3.5 text-slate-400">{file.date}</td>
                    <td className="p-3.5 px-6 text-right">
                      <button
                        onClick={() => handleDelete(file.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 transition-colors"
                        title="Xóa tệp"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

