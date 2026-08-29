import { type HTMLAttributes, forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-[var(--radius-full)] transition-colors",
  {
    variants: {
      variant: {
        waiting: "bg-gold/15 dark:bg-[#c9a84c]/15 text-gold border border-gold/30 dark:border-[#c9a84c]/30",
        serving: "bg-sage/15 dark:bg-[#7a8a6a]/15 text-sage-dark dark:text-[#9aaa8a] border border-sage/30 dark:border-[#7a8a6a]/30",
        completed: "bg-charcoal/10 dark:bg-[#b0a99f]/10 text-charcoal dark:text-[#b0a99f] border border-charcoal/20 dark:border-[#b0a99f]/20",
        cancelled: "bg-terracotta/10 dark:bg-terracotta/15 text-terracotta border border-terracotta/20 dark:border-terracotta/30",
        default: "bg-warm-gray dark:bg-[#2a2622] text-charcoal-light dark:text-[#b0a99f] border border-warm-gray-dark dark:border-[#3a3632]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(badgeVariants({ variant }), className)}
        {...props}
      />
    );
  }
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
