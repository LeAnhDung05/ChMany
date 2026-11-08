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
  ".svg", // Prohibited: SVG can embed arbitrary JavaScript
  ".xml",
  ".py",
  ".rb",
  ".dll",
  ".so",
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
  // Strip path separators, null bytes, and dot-dots
  const basename = filename
    .replace(/\0/g, "")
    .replace(/\\/g, "/")
    .split("/")
    .pop() || "unnamed_file";

  // Retain only alphanumeric characters, dashes, underscores, and dots
  const clean = basename.replace(/[^a-zA-Z0-9._-]/g, "_");

  // Prevent dot-only filenames or hidden files (.env, ...)
  if (clean.startsWith(".")) {
    return `file_${clean.substring(1)}`;
  }
  return clean;
}

/**
 * Validates file upload metadata, MIME types, and size constraints.
 */
export function validateUploadedFile(
  filename: string,
  mimeType: string,
  sizeBytes: number
): FileValidationResult {
  // 1. Check filename extension
  const lowerName = filename.toLowerCase();
  const extMatch = lowerName.match(/\.[a-z0-9]+$/);
  const ext = extMatch ? extMatch[0] : "";

  if (FORBIDDEN_EXTENSIONS.has(ext)) {
    return {
      isValid: false,
      error: `Định dạng tệp '${ext}' bị cấm vì lý do an toàn bảo mật (Executable/Script blocked).`,
    };
  }

  // 2. Validate MIME type against strict allowlist
  if (!ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())) {
    return {
      isValid: false,
      error: `Loại tệp '${mimeType}' không được hỗ trợ. Chỉ chấp nhận Audio (MP3, WAV, WEBM) và Hình ảnh (JPEG, PNG, WEBP).`,
    };
  }

  // 3. Determine category and enforce size limits
  const isAudio = mimeType.startsWith("audio/");
  const isImage = mimeType.startsWith("image/");
  const category = isAudio ? "audio" : "image";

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

  // 4. Generate secure unique sanitized filename
  const sanitized = sanitizeFilename(filename);
  const safeUniqueName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}_${sanitized}`;

  return {
    isValid: true,
    sanitizedFilename: safeUniqueName,
    category,
  };
}

