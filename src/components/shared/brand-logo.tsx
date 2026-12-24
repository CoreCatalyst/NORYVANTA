import Image from "next/image";
import { cn } from "@/lib/utils";

export function BrandLogo({
  variant = "full",
  size = "md",
  className,
  priority = false,
}: {
  variant?: "full" | "symbol" | "wordmark";
  size?: "sm" | "md" | "lg";
  className?: string;
  priority?: boolean;
}) {
  const symbolSize = size === "sm" ? 30 : size === "lg" ? 48 : 38;
  const wordmarkHeight = size === "sm" ? 24 : size === "lg" ? 40 : 32;
  const wordmarkWidth = Math.round((wordmarkHeight * 1207) / 373);

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none shrink-0", className)}>
      {(variant === "full" || variant === "symbol") && (
        <Image
          src="/assets/noryvanta-logo-symbol.webp"
          alt="Noryvanta official logo symbol"
          width={Math.round((symbolSize * 776) / 668)}
          height={symbolSize}
          priority={priority}
          className="h-auto w-auto shrink-0 object-contain"
          style={{ maxHeight: symbolSize }}
        />
      )}
      {(variant === "full" || variant === "wordmark") && (
        <Image
          src="/assets/noryvanta-wordmark.webp"
          alt="Noryvanta Global Solutions"
          width={wordmarkWidth}
          height={wordmarkHeight}
          priority={priority}
          className="h-auto w-auto shrink-0 object-contain"
          style={{ maxHeight: wordmarkHeight }}
        />
      )}
    </span>
  );
}
