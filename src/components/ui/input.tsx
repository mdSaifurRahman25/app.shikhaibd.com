import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "flex h-10 w-full rounded-xl border border-[#DDD8CE] bg-white px-3.5 py-2 text-sm text-[#16181D] placeholder:text-[#A8A29E] transition focus-visible:outline-none focus-visible:border-[#1B6B44] focus-visible:ring-2 focus-visible:ring-[#1B6B44]/15 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";
