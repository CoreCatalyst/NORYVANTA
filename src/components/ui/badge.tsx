import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#123653]/15 bg-[#123653]/5 text-[#123653]",
        teal: "border-[#1597A8]/30 bg-[#1597A8]/10 text-[#0E7886]",
        sky: "border-[#36B7D5]/40 bg-[#36B7D5]/15 text-[#123653]",
        success: "border-emerald-200 bg-emerald-50 text-emerald-800",
        warning: "border-amber-200 bg-amber-50 text-amber-900",
        danger: "border-red-200 bg-red-50 text-red-800",
        neutral: "border-[#E5EAF0] bg-[#F5F8FA] text-[#52606F]",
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
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
