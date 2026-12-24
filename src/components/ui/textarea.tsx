import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[112px] w-full rounded-xl border border-[#E5EAF0] bg-white px-3.5 py-2.5 text-sm text-[#172D42] placeholder:text-[#6B7785] transition-colors focus-visible:border-[#1597A8] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#1597A8]/30 disabled:cursor-not-allowed disabled:bg-[#F5F8FA]",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
