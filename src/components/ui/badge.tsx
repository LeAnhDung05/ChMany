import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
    | "default"
    | "secondary"
    | "destructive"
    | "outline"
    | "success"
    | "warning"
    | "german"
    | "chinese";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 select-none",
        {
          "border-transparent bg-primary text-primary-foreground":
            variant === "default",
          "border-transparent bg-secondary text-secondary-foreground":
            variant === "secondary",
          "border-transparent bg-destructive text-destructive-foreground":
            variant === "destructive",
          "text-foreground border-border bg-card": variant === "outline",
          "border-emerald-200/80 bg-[#EAF4F1] text-[#25534B] dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200":
            variant === "success",
          "border-amber-200/90 bg-[#FDF3EA] text-[#9A4B2A] dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200":
            variant === "warning",
          "border-[#E7C9AE] bg-[#FAF0E6] text-[#9A4B2A] dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200":
            variant === "german",
          "border-[#E9C1BE] bg-[#FBF0EF] text-[#9F332C] dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-200":
            variant === "chinese",
        },
        className
      )}
      {...props}
    />
  );
}

export { Badge };

