import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-accessible",
  {
    variants: {
      variant: {
        default:
          "bg-[#123653] text-white shadow-sm hover:bg-[#0D2940] active:scale-[0.99]",
        teal:
          "bg-[#0E7886] text-white shadow-sm hover:bg-[#0B6370] active:scale-[0.99]",
        outline:
          "border border-[#E5EAF0] bg-white text-[#123653] hover:bg-[#F5F8FA] hover:border-[#123653]/30",
        secondary:
          "bg-[#F5F8FA] text-[#123653] border border-[#E5EAF0] hover:bg-[#EBF1F5]",
        ghost:
          "text-[#172D42] hover:bg-[#F5F8FA] hover:text-[#123653]",
        destructive:
          "bg-[#B91C1C] text-white hover:bg-[#991B1B]",
        link:
          "text-[#0E7886] underline-offset-4 hover:underline p-0 h-auto font-semibold",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 px-3.5 text-xs rounded-lg",
        lg: "h-12 px-7 text-base rounded-xl",
        icon: "h-10 w-10 rounded-xl",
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
