import crypto from "node:crypto";

/**
 * Secure File Upload Validation & Sanitization Engine
 * Protects against SVG Stored XSS, Remote Code Execution (RCE), Path Traversal, and Zip Bombs.
 */

export const ALLOWED_MIME_TYPES = new Set([
  // Safe Audio
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/wave",
  "audio/x-wav",
  "audio/webm",
  "audio/ogg",
  // Safe Raster Images (Excludes SVG to prevent script execution)
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export const ALLOWED_EXTENSIONS_BY_CATEGORY: Record<"audio" | "image", Set<string>> = {
  audio: new Set([".mp3", ".wav", ".webm", ".ogg"]),
  image: new Set([".jpg", ".jpeg", ".png", ".webp"]),
};

export const FORBIDDEN_EXTENSIONS = new Set([
  ".exe",
  ".bat",
  ".cmd",
  ".sh",
  ".php",
  ".phtml",
  ".php5",
  ".js",
  ".mjs",
  ".ts",
  ".jsx",
  ".tsx",
  ".html",
  ".htm",
  ".xhtml",
  ".shtml",
  ".svg",
  ".svgz",
  ".xml",
  ".py",
  ".rb",
  ".dll",
  ".so",
  ".jsp",
  ".aspx",
]);

export const MAX_AUDIO_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
  sanitizedFilename?: string;
  category?: "audio" | "image";
}

/**
 * Sanitizes a filename to eliminate path traversal and null byte injections.
 */
export function sanitizeFilename(filename: string): string {
  const basename =
    filename
      .replace(/\0/g, "")
      .replace(/\\/g, "/")
      .split("/")
      .pop() || "unnamed_file";

  const clean = basename.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/\.+$/g, "");

  if (!clean || clean.startsWith(".")) {
    return `file_${clean.replace(/^\.+/, "") || "unnamed"}`;
  }
  return clean;
}

/**
 * Optional magic-byte check when raw file bytes are available on the server.
 */
export function verifyMagicBytes(buffer: Uint8Array, category: "audio" | "image"): boolean {
  if (buffer.byteLength < 4) return false;
  if (category === "image") {
    // PNG: 89 50 4E 47
    if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
      return true;
    }
    // JPEG: FF D8 FF
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return true;
    }
    // WEBP: RIFF....WEBP
    if (
      buffer.byteLength >= 12 &&
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46 &&
      buffer[8] === 0x57 &&
      buffer[9] === 0x45 &&
      buffer[10] === 0x42 &&
      buffer[11] === 0x50
    ) {
      return true;
    }
    return false;
  }

  // Audio signatures: ID3 / MPEG sync / RIFF WAV / OggS / WebM EBML
  if (buffer[0] === 0x49 && buffer[1] === 0x44 && buffer[2] === 0x33) return true; // ID3
  if (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0) return true; // MP3 frame
  if (buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46) return true; // RIFF/WAV
  if (buffer[0] === 0x4f && buffer[1] === 0x67 && buffer[2] === 0x67 && buffer[3] === 0x53) return true; // OggS
  if (buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) return true; // WebM/Matroska
  return false;
}

/**
 * Validates file upload metadata, MIME types, extension allowlist, and size constraints.
 */
export function validateUploadedFile(
  filename: string,
  mimeType: string,
  sizeBytes: number,
  magicBytes?: Uint8Array
): FileValidationResult {
  const normalizedName = filename.trim().replace(/\.+$/g, "").toLowerCase();
  const extMatch = normalizedName.match(/\.[a-z0-9]+$/);
  const ext = extMatch ? extMatch[0] : "";

  if (FORBIDDEN_EXTENSIONS.has(ext)) {
    return {
      isValid: false,
      error: `Định dạng tệp '${ext}' bị cấm vì lý do an toàn bảo mật (Executable/Script blocked).`,
    };
  }

  const normalizedMime = mimeType.trim().toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(normalizedMime)) {
    return {
      isValid: false,
      error: `Loại tệp '${mimeType}' không được hỗ trợ. Chỉ chấp nhận Audio (MP3, WAV, WEBM, OGG) và Hình ảnh (JPEG, PNG, WEBP).`,
    };
  }

  const isAudio = normalizedMime.startsWith("audio/");
  const isImage = normalizedMime.startsWith("image/");
  const category: "audio" | "image" = isAudio ? "audio" : "image";

  if (!ext || !ALLOWED_EXTENSIONS_BY_CATEGORY[category].has(ext)) {
    return {
      isValid: false,
      error: `Phần mở rộng '${ext || "(trống)"}' không khớp với loại tệp ${category}.`,
    };
  }

  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return {
      isValid: false,
      error: "Dung lượng tệp không hợp lệ.",
    };
  }

  if (isAudio && sizeBytes > MAX_AUDIO_SIZE_BYTES) {
    return {
      isValid: false,
      error: `Tệp âm thanh vượt quá dung lượng tối đa cho phép (${MAX_AUDIO_SIZE_BYTES / (1024 * 1024)} MB).`,
    };
  }

  if (isImage && sizeBytes > MAX_IMAGE_SIZE_BYTES) {
    return {
      isValid: false,
      error: `Tệp hình ảnh vượt quá dung lượng tối đa cho phép (${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)} MB).`,
    };
  }

  if (magicBytes && !verifyMagicBytes(magicBytes, category)) {
    return {
      isValid: false,
      error: "Nội dung nhị phân của tệp không khớp với định dạng khai báo.",
    };
  }

  const sanitized = sanitizeFilename(filename);
  const safeUniqueName = `${Date.now()}_${crypto.randomUUID().slice(0, 8)}_${sanitized}`;

  return {
    isValid: true,
    sanitizedFilename: safeUniqueName,
    category,
  };
}
