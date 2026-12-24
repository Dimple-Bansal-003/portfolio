import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B700] focus-visible:ring-offset-2 focus-visible:ring-offset-[#06080D] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#F5B700] text-[#06080D] font-semibold hover:bg-[#FACC15] shadow-[0_0_28px_-8px_rgba(245,183,0,0.65)]",
        outline:
          "border border-white/15 bg-[#091224]/75 text-[#F8FAFC] hover:border-[#F5B700]/60 hover:bg-[#0F1E3B]",
        ghost: "text-[#94A3B8] hover:bg-white/8 hover:text-[#F8FAFC]",
        gold:
          "border border-[#DC2626]/55 bg-[#DC2626]/16 text-[#FCA5A5] hover:bg-[#DC2626]/28",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 px-3.5 text-xs",
        lg: "h-11 px-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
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
