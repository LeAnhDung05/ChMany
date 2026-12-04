"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarPaletteClass, getVietnameseInitials } from "@/lib/utils/avatar-initials";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  fullName?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  className?: string;
  fallbackClassName?: string;
  useRoleAccent?: "admin" | "teacher" | "student";
}

/**
 * Displays a learner's profile image if available; otherwise renders deterministic
 * Vietnamese multi-word initials (e.g., "Lê Anh Dũng" -> "LAD") with a harmonious color palette.
 */
export function UserAvatar({
  fullName,
  email,
  avatarUrl,
  className,
  fallbackClassName,
  useRoleAccent,
}: UserAvatarProps) {
  const initials = getVietnameseInitials(fullName, email);
  const paletteClass =
    useRoleAccent === "admin"
      ? "bg-purple-700 text-white"
      : useRoleAccent === "teacher"
        ? "bg-emerald-600 text-white"
        : getAvatarPaletteClass(fullName || email);

  return (
    <Avatar className={cn("select-none", className)} data-testid="user-avatar">
      {avatarUrl ? (
        <AvatarImage
          src={avatarUrl}
          alt={fullName || email || "Ảnh đại diện học viên"}
        />
      ) : null}
      <AvatarFallback
        className={cn(
          "font-extrabold tracking-tight border",
          initials.length >= 3 ? "text-[10px]" : "text-xs",
          paletteClass,
          fallbackClassName
        )}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
