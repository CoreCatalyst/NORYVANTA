import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3.5 py-2 text-sm text-[#172D42] placeholder:text-[#6B7785] transition-colors focus-visible:border-[#1597A8] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#1597A8]/30 disabled:cursor-not-allowed disabled:bg-[#F5F8FA] disabled:opacity-60",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
