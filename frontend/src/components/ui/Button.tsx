"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-ui font-medium transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta disabled:opacity-40 disabled:pointer-events-none cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-charcoal text-warm-white hover:bg-charcoal-light active:scale-[0.98] dark:bg-[#e8e4de] dark:text-[#1a1816] dark:hover:bg-[#d0ccc6] dark:active:bg-[#b0a99f]",
        secondary:
          "bg-transparent text-charcoal border-hairline hover:bg-warm-gray active:scale-[0.98] dark:text-[#e8e4de] dark:border-[#3a3632] dark:hover:bg-[#2a2622] dark:hover:border-[#4a4540]",
        ghost:
          "bg-transparent text-charcoal hover:bg-warm-gray active:scale-[0.98] dark:text-[#e8e4de] dark:hover:bg-[#2a2622]",
        danger:
          "bg-terracotta text-white hover:bg-terracotta-dark active:scale-[0.98]",
        success:
          "bg-sage text-white hover:bg-sage-dark active:scale-[0.98]",
      },
      size: {
        sm: "h-8 px-3 text-sm rounded-[var(--radius-sm)]",
        md: "h-10 px-5 text-sm rounded-[var(--radius-md)]",
        lg: "h-12 px-8 text-base rounded-[var(--radius-md)]",
        xl: "h-14 px-10 text-lg rounded-[var(--radius-md)]",
        icon: "h-10 w-10 rounded-[var(--radius-sm)]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
