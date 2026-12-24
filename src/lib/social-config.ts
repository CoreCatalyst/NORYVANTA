import { COMPANY_CONFIG, toGoogleMapsDirectionsUrl } from "@/lib/company-config";

export type SocialPlatformKey =
  | "linkedin"
  | "youtube"
  | "instagram"
  | "facebook"
  | "x"
  | "github";

export interface SocialPlatformMeta {
  key: SocialPlatformKey;
  label: string;
  description: string;
  urlField:
    | "linkedinUrl"
    | "youtubeUrl"
    | "instagramUrl"
    | "facebookUrl"
    | "twitterUrl"
    | "githubUrl";
  enabledField:
    | "linkedinEnabled"
    | "youtubeEnabled"
    | "instagramEnabled"
    | "facebookEnabled"
    | "twitterEnabled"
    | "githubEnabled";
  placeholder: string;
}

export const SOCIAL_PLATFORMS: readonly SocialPlatformMeta[] = [
  {
    key: "linkedin",
    label: "LinkedIn",
    description: "Primary corporate platform",
    urlField: "linkedinUrl",
    enabledField: "linkedinEnabled",
    placeholder: "https://www.linkedin.com/company/...",
  },
  {
    key: "youtube",
    label: "YouTube",
    description: "Technology videos and demonstrations",
    urlField: "youtubeUrl",
    enabledField: "youtubeEnabled",
    placeholder: "https://www.youtube.com/@...",
  },
  {
    key: "instagram",
    label: "Instagram",
    description: "Company branding and visual content",
    urlField: "instagramUrl",
    enabledField: "instagramEnabled",
    placeholder: "https://www.instagram.com/...",
  },
  {
    key: "facebook",
    label: "Facebook",
    description: "Business announcements",
    urlField: "facebookUrl",
    enabledField: "facebookEnabled",
    placeholder: "https://www.facebook.com/...",
  },
  {
    key: "x",
    label: "X (Twitter)",
    description: "Technology news and updates",
    urlField: "twitterUrl",
    enabledField: "twitterEnabled",
    placeholder: "https://x.com/...",
  },
  {
    key: "github",
    label: "GitHub",
    description: "Developer projects and repositories",
    urlField: "githubUrl",
    enabledField: "githubEnabled",
    placeholder: "https://github.com/CoreCatalyst/NORYVANTA",
  },
] as const;

export const DEFAULT_WHATSAPP_MESSAGE =
  "Hello NORYVANTA Team, I would like to know more about your technology services.";

/**
 * Centralized default configuration.
 * Only GitHub is supplied as an actual company repository URL.
 * All other social accounts remain intentionally empty and hidden until verified & configured.
 */
export const socialLinks: Record<SocialPlatformKey, string> = {
  linkedin: "",
  youtube: "",
  instagram: "",
  facebook: "",
  x: "",
  github: COMPANY_CONFIG.github,
};

export const businessContact = {
  whatsapp: COMPANY_CONFIG.phone,
  whatsappMessage: DEFAULT_WHATSAPP_MESSAGE,
  phone: COMPANY_CONFIG.phone,
  email: COMPANY_CONFIG.email,
  mapsUrl: COMPANY_CONFIG.googleMapsDirectionsUrl,
} as const;

export function isValidHttpsUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function safeHttpsUrl(url: string | null | undefined): string | null {
  if (!isValidHttpsUrl(url)) return null;
  return new URL(url!.trim()).toString();
}

export function buildWhatsAppUrl(
  phone: string | null | undefined,
  message?: string | null
): string | null {
  const digits = (phone || "").replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  const text = (message || DEFAULT_WHATSAPP_MESSAGE).trim();
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export interface SocialSettingsInput {
  linkedinUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  githubUrl: string;
  linkedinEnabled: boolean;
  youtubeEnabled: boolean;
  instagramEnabled: boolean;
  facebookEnabled: boolean;
  twitterEnabled: boolean;
  githubEnabled: boolean;
  whatsappEnabled: boolean;
  whatsappNumber: string;
  whatsappMessage: string;
  googleMapsDirectionsUrl: string;
  registeredAddress: string;
}

export interface ActiveSocialProfile {
  key: SocialPlatformKey;
  label: string;
  description: string;
  url: string;
}

/**
 * Returns only enabled platforms with valid HTTPS URLs.
 * Unconfigured or disabled accounts are strictly excluded so zero broken/fake links render.
 */
export function getActiveSocialProfiles(settings: SocialSettingsInput): ActiveSocialProfile[] {
  return SOCIAL_PLATFORMS.flatMap((platform) => {
    const enabled = settings[platform.enabledField];
    const safeUrl = safeHttpsUrl(settings[platform.urlField]);
    if (!enabled || !safeUrl) return [];
    return [
      {
        key: platform.key,
        label: platform.label,
        description: platform.description,
        url: safeUrl,
      },
    ];
  });
}

export function getResolvedMapsDirectionsUrl(settings: {
  googleMapsDirectionsUrl?: string;
  registeredAddress?: string;
}): string {
  const custom = safeHttpsUrl(settings.googleMapsDirectionsUrl);
  if (custom) return custom;
  return toGoogleMapsDirectionsUrl(settings.registeredAddress || COMPANY_CONFIG.address);
}
