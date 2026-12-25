import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E36] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090C] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#F4F3EE] text-[#08090C] font-semibold hover:bg-white shadow-[0_10px_30px_-10px_rgba(244,243,238,0.28)]",
        outline:
          "border border-white/15 bg-[#111319] text-[#F5F5F0] hover:border-white/35 hover:bg-[#171A22]",
        ghost: "text-[#989DA8] hover:bg-white/6 hover:text-[#F5F5F0]",
        gold:
          "border border-[#FF2E36]/45 bg-[#FF2E36]/12 text-[#FDA4AF] hover:bg-[#FF2E36]/22 hover:text-white",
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
