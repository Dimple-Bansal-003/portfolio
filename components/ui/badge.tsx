import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-white/12 bg-[#141720] text-[#E5E7EB]",
        accent: "border-[#FF2E36]/40 bg-[#FF2E36]/10 text-[#FDA4AF]",
        gold: "border-[#D4B475]/40 bg-[#D4B475]/10 text-[#E7D2A2]",
        muted: "border-white/10 bg-white/[0.03] text-[#989DA8]",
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
