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
    "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none",
    {
      "bg-primary text-primary-foreground shadow hover:bg-primary/90":
        variant === "default",
      "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90":
        variant === "destructive",
      "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground":
        variant === "outline",
      "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80":
        variant === "secondary",
      "hover:bg-accent hover:text-accent-foreground": variant === "ghost",
      "text-primary underline-offset-4 hover:underline": variant === "link",
      "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700":
        variant === "success",
      "bg-amber-500 text-white shadow-sm hover:bg-amber-600":
        variant === "warning",
      "h-9 px-4 py-2": size === "default",
      "h-8 rounded-md px-3 text-xs": size === "sm",
      "h-11 rounded-md px-8 text-base font-semibold": size === "lg",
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
