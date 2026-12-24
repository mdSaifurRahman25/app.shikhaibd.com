import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B6B44]/40 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "btn-solid bg-[#1B6B44] text-white shadow-sm shadow-[#1B6B44]/20 hover:bg-[#14532D]",
        animated:
          "btn-solid move-gradient text-white shadow-sm shadow-[#1B6B44]/25 hover:brightness-105",
        outline:
          "border border-[#DDD8CE] bg-white text-[#16181D] hover:border-[#1B6B44]/50 hover:bg-[#FAF8F5]",
        ghost:
          "text-[#57534E] hover:bg-[#EFECE6] hover:text-[#16181D]",
        destructive:
          "btn-solid bg-rose-600 text-white shadow-sm shadow-rose-600/20 hover:bg-rose-700",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base font-semibold",
        icon: "h-10 w-10",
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
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { buttonVariants };
