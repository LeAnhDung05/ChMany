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
          "text-foreground border-border": variant === "outline",
          "border-emerald-200 bg-emerald-50 text-emerald-800":
            variant === "success",
          "border-amber-200 bg-amber-50 text-amber-800": variant === "warning",
          "border-amber-300 bg-amber-100 text-amber-900": variant === "german",
          "border-red-300 bg-red-100 text-red-900": variant === "chinese",
        },
        className
      )}
      {...props}
    />
  );
}

export { Badge };

