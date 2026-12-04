/**
 * Vietnamese-aware avatar initials & deterministic harmonious theme palette.
 * Example: "Lê Anh Dũng" -> "LAD", "Nguyễn Thị Hoa" -> "NTH", "Đặng Bảo" -> "ĐB".
 */

const AVATAR_PALETTES = [
  "bg-indigo-100 text-indigo-800 border-indigo-200",
  "bg-blue-100 text-blue-800 border-blue-200",
  "bg-emerald-100 text-emerald-800 border-emerald-200",
  "bg-amber-100 text-amber-800 border-amber-200",
  "bg-rose-100 text-rose-800 border-rose-200",
  "bg-violet-100 text-violet-800 border-violet-200",
  "bg-teal-100 text-teal-800 border-teal-200",
  "bg-sky-100 text-sky-800 border-sky-200",
] as const;

/**
 * Extracts uppercase initials from every component of a learner's full name
 * (e.g., "Lê Anh Dũng" -> "LAD"), preserving Vietnamese letters such as Đ, Ă, Â, Ê, Ô, Ơ, Ư
 * while normalizing to clean uppercase base letters when appropriate.
 * Caps at 3 initials for compact avatar circles (first + middle + last for 4+ word names).
 */
export function getVietnameseInitials(
  fullName?: string | null,
  email?: string | null
): string {
  const cleanedName = (fullName ?? "")
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ");

  if (cleanedName) {
    const parts = cleanedName
      .split(" ")
      .map((part) => part.replace(/^[^A-Za-zÀ-ỹĐđ0-9]+|[^A-Za-zÀ-ỹĐđ0-9]+$/g, ""))
      .filter(Boolean);

    if (parts.length === 1) {
      const chars = Array.from(parts[0]);
      return chars
        .slice(0, 2)
        .join("")
        .toLocaleUpperCase("vi-VN");
    }

    if (parts.length <= 3) {
      return parts
        .map((part) => Array.from(part)[0] ?? "")
        .join("")
        .toLocaleUpperCase("vi-VN");
    }

    // For 4+ word Vietnamese names (e.g. "Nguyễn Thị Minh Anh"), take first + penultimate + last ("NMA")
    const selected = [parts[0], parts[parts.length - 2], parts[parts.length - 1]];
    return selected
      .map((part) => Array.from(part)[0] ?? "")
      .join("")
      .toLocaleUpperCase("vi-VN");
  }

  const emailLocal = (email ?? "").split("@")[0]?.trim() || "";
  if (emailLocal) {
    const segments = emailLocal.split(/[._-]+/).filter(Boolean);
    if (segments.length >= 2) {
      return segments
        .slice(0, 3)
        .map((s) => Array.from(s)[0] ?? "")
        .join("")
        .toLocaleUpperCase("vi-VN");
    }
    return Array.from(emailLocal)
      .slice(0, 2)
      .join("")
      .toLocaleUpperCase("vi-VN");
  }

  return "HV";
}

/**
 * Returns a deterministic Tailwind class triplet (background, text, border)
 * derived from the learner's name or email so the avatar color stays consistent
 * across Navbar, Sidebar, Dashboard, and Profile.
 */
export function getAvatarPaletteClass(seed?: string | null): string {
  const text = (seed ?? "chmany").normalize("NFC").trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) | 0;
  }
  const index = Math.abs(hash) % AVATAR_PALETTES.length;
  return AVATAR_PALETTES[index];
}
