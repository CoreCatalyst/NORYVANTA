import Image from "next/image";
import { cn } from "@/lib/utils";
import { COMPANY_CONFIG } from "@/lib/company-config";

export function BrandLogo({
  variant = "full",
  size = "md",
  showDescriptor = false,
  className,
  priority = false,
}: {
  variant?: "full" | "symbol" | "wordmark";
  size?: "sm" | "md" | "lg";
  showDescriptor?: boolean;
  className?: string;
  priority?: boolean;
}) {
  const symbolHeight = size === "sm" ? 30 : size === "lg" ? 48 : 38;
  const wordmarkHeight = size === "sm" ? 24 : size === "lg" ? 40 : 32;
  const wordmarkWidth = Math.round((wordmarkHeight * 1207) / 373);
  const titleClass =
    size === "sm"
      ? "text-lg tracking-[0.06em]"
      : size === "lg"
        ? "text-3xl tracking-[0.07em]"
        : "text-[22px] tracking-[0.06em]";

  if (variant === "wordmark") {
    return (
      <span className={cn("inline-flex items-center select-none shrink-0", className)}>
        <Image
          src="/assets/noryvanta-wordmark.webp"
          alt={`${COMPANY_CONFIG.brandName} — ${COMPANY_CONFIG.brandDescriptor}`}
          width={wordmarkWidth}
          height={wordmarkHeight}
          priority={priority}
          className="h-auto w-auto shrink-0 object-contain"
          style={{ maxHeight: wordmarkHeight }}
        />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none shrink-0", className)}>
      <Image
        src="/assets/noryvanta-logo-symbol.webp"
        alt="NORYVANTA official logo symbol"
        width={Math.round((symbolHeight * 776) / 668)}
        height={symbolHeight}
        priority={priority}
        className="h-auto w-auto shrink-0 object-contain"
        style={{ maxHeight: symbolHeight }}
      />
      {variant === "full" && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-heading font-extrabold text-[#123653]",
              titleClass
            )}
          >
            {COMPANY_CONFIG.brandName}
          </span>
          {showDescriptor && (
            <span className="mt-1 text-[9.5px] font-bold tracking-[0.18em] text-[#52606F]">
              {COMPANY_CONFIG.brandDescriptorUpper}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
