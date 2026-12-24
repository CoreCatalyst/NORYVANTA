import {
  Facebook,
  Github,
  Instagram,
  Linkedin,
  Youtube,
  type LucideProps,
} from "lucide-react";
import type { ActiveSocialProfile, SocialPlatformKey } from "@/lib/social-config";
import { cn } from "@/lib/utils";

function XBrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const ICON_MAP: Record<SocialPlatformKey, React.ComponentType<LucideProps>> = {
  linkedin: Linkedin,
  youtube: Youtube,
  instagram: Instagram,
  facebook: Facebook,
  x: XBrandIcon as unknown as React.ComponentType<LucideProps>,
  github: Github,
};

export function SocialPlatformIcon({
  platform,
  className = "h-4 w-4",
}: {
  platform: SocialPlatformKey;
  className?: string;
}) {
  const Icon = ICON_MAP[platform];
  return <Icon className={className} aria-hidden="true" />;
}

export function SocialLinks({
  profiles,
  variant = "icon",
  className,
}: {
  profiles: ActiveSocialProfile[];
  variant?: "icon" | "pill" | "card";
  className?: string;
}) {
  if (profiles.length === 0) return null;

  if (variant === "card") {
    return (
      <div className={cn("grid grid-cols-1 sm:grid-cols-2 gap-3", className)}>
        {profiles.map((p) => (
          <a
            key={p.key}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow NORYVANTA on ${p.label} (opens in a new tab)`}
            className="group flex items-center gap-3 rounded-xl border border-[#E5EAF0] bg-white p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1597A8]/50 hover:shadow-[0_10px_22px_-12px_rgba(18,54,83,0.16)]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F8FA] border border-[#E5EAF0] text-[#123653] transition-colors group-hover:bg-[#123653] group-hover:border-[#123653] group-hover:text-white">
              <SocialPlatformIcon platform={p.key} className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-[#123653] group-hover:text-[#0E7886] transition-colors">
                {p.label}
              </span>
              <span className="block text-[11px] text-[#52606F] truncate">{p.description}</span>
            </span>
          </a>
        ))}
      </div>
    );
  }

  if (variant === "pill") {
    return (
      <div className={cn("flex flex-wrap items-center gap-2.5", className)}>
        {profiles.map((p) => (
          <a
            key={p.key}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${p.label} (opens in a new tab)`}
            className="group inline-flex items-center gap-2 rounded-full border border-[#E5EAF0] bg-white px-4 py-2 text-xs font-semibold text-[#123653] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1597A8] hover:text-[#0E7886] hover:shadow-sm"
          >
            <SocialPlatformIcon platform={p.key} className="h-3.5 w-3.5 text-[#0E7886]" />
            <span>{p.label}</span>
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {profiles.map((p) => (
        <a
          key={p.key}
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          title={`Connect on ${p.label}`}
          aria-label={`Connect with NORYVANTA on ${p.label} (opens in a new tab)`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5EAF0] bg-white text-[#123653] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1597A8] hover:bg-[#123653] hover:text-white"
        >
          <SocialPlatformIcon platform={p.key} className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}
