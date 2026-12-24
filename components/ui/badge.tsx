import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-white/12 bg-[#0B1428]/85 text-[#E2E8F0]",
        accent: "border-[#DC2626]/45 bg-[#DC2626]/14 text-[#FCA5A5]",
        gold: "border-[#F5B700]/45 bg-[#F5B700]/14 text-[#FDE68A]",
        muted: "border-white/10 bg-white/[0.04] text-[#94A3B8]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
