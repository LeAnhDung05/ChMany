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
    "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none",
    {
      "bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(31,29,26,0.08)] hover:bg-primary/90":
        variant === "default",
      "bg-destructive text-destructive-foreground shadow-2xs hover:bg-destructive/90":
        variant === "destructive",
      "border border-border bg-card text-foreground shadow-[0_1px_1px_rgba(31,29,26,0.02)] hover:bg-muted hover:text-foreground":
        variant === "outline",
      "bg-secondary text-secondary-foreground shadow-2xs hover:bg-secondary/85":
        variant === "secondary",
      "hover:bg-muted hover:text-foreground": variant === "ghost",
      "text-primary underline-offset-4 hover:underline": variant === "link",
      "bg-primary text-primary-foreground shadow-2xs hover:bg-primary/90":
        variant === "success",
      "bg-[#B85D38] text-white shadow-2xs hover:bg-[#A14F2E]":
        variant === "warning",
      "h-9 px-4 py-2": size === "default",
      "h-8 rounded-xl px-3 text-xs": size === "sm",
      "h-11 rounded-xl px-7 text-sm font-bold": size === "lg",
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
