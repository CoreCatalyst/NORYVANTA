"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/social-config";

export function WhatsAppButton({
  enabled,
  phoneNumber,
  message,
}: {
  enabled: boolean;
  phoneNumber: string;
  message: string;
}) {
  if (!enabled) return null;
  const href = buildWhatsAppUrl(phoneNumber, message);
  if (!href) return null;

  return (
    <div className="group fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2 print:hidden">
      <span
        role="tooltip"
        className="pointer-events-none hidden sm:inline-flex items-center rounded-lg border border-[#E5EAF0] bg-white px-3 py-1.5 text-xs font-semibold text-[#123653] opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 whitespace-nowrap"
      >
        Chat on WhatsApp
      </span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Start a WhatsApp chat with NORYVANTA (opens in a new tab)"
        title="Chat with NORYVANTA on WhatsApp"
        className="inline-flex h-12 w-12 sm:h-[52px] sm:w-[52px] items-center justify-center rounded-full border border-[#0E7886]/20 bg-[#123653] text-white shadow-[0_10px_28px_-8px_rgba(18,54,83,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0E7886] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7886]"
      >
        <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
      </a>
    </div>
  );
}
