import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link"
    | "success"
    | "warning";
  size?: "default" | "sm" | "lg" | "icon";
}

export function buttonVariants({
  variant = "default",
  size = "default",
  className,
}: Pick<ButtonProps, "variant" | "size" | "className"> = {}): string {
  return cn(
    "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none active:scale-[0.985]",
    {
      "chmany-violet-gradient text-white shadow-[0_6px_18px_-5px_rgba(116,68,251,0.45)] hover:shadow-[0_10px_22px_-6px_rgba(116,68,251,0.52)]":
        variant === "default",
      "bg-destructive text-destructive-foreground shadow-2xs hover:bg-destructive/90":
        variant === "destructive",
      "border border-border bg-card text-foreground shadow-[0_1px_2px_rgba(30,27,58,0.03)] hover:bg-accent/70 hover:border-primary/30 hover:text-accent-foreground":
        variant === "outline",
      "bg-secondary text-secondary-foreground hover:bg-primary/15":
        variant === "secondary",
      "hover:bg-accent/70 hover:text-accent-foreground": variant === "ghost",
      "text-primary underline-offset-4 hover:underline": variant === "link",
      "bg-emerald-600 text-white shadow-2xs hover:bg-emerald-700":
        variant === "success",
      "bg-amber-500 text-white shadow-2xs hover:bg-amber-600":
        variant === "warning",
      "h-9 px-4 py-2": size === "default",
      "h-8 rounded-xl px-3 text-xs": size === "sm",
      "h-11 rounded-2xl px-7 text-sm font-bold": size === "lg",
      "h-9 w-9 p-0": size === "icon",
    },
    className
  );
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={buttonVariants({ variant, size, className })}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
