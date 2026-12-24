import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "border-[#1B6B44]/20 bg-[#E7F3EC] text-[#166534]",
        cyan: "border-sky-600/20 bg-sky-50 text-sky-800",
        success: "border-emerald-600/20 bg-emerald-50 text-emerald-800",
        warning: "border-amber-600/25 bg-amber-50 text-amber-800",
        destructive: "border-rose-600/20 bg-rose-50 text-rose-700",
        muted: "border-[#E8E4DC] bg-[#F2EFE9] text-[#57534E]",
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

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
