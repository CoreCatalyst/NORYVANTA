import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const registerClientSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(100),
  companyName: z.string().trim().min(2, "Company name is required.").max(120),
  email: z.string().trim().email("Enter a valid business email."),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters.")
    .regex(/[A-Z]/, "Include at least one uppercase letter.")
    .regex(/[0-9]/, "Include at least one number."),
  website: z.string().max(0, "Spam check failed.").optional(), // honeypot
});

export const contactInquirySchema = z.object({
  inquiryType: z
    .enum(["CONTACT", "PROJECT_QUOTE", "WEB_MOBILE", "AI_SAAS", "DATA_ANALYTICS", "TENDER_ALERT"])
    .default("CONTACT"),
  fullName: z.string().trim().min(2, "Full name is required.").max(100),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().trim().max(24).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Subject is required.").max(160),
  message: z.string().trim().min(10, "Please share at least 10 characters of detail.").max(4000),
  category: z.string().trim().max(80).optional().or(z.literal("")),
  projectName: z.string().trim().max(140).optional().or(z.literal("")),
  businessType: z.string().trim().max(80).optional().or(z.literal("")),
  serviceRequired: z.string().trim().max(120).optional().or(z.literal("")),
  estimatedBudget: z.string().trim().max(80).optional().or(z.literal("")),
  timeline: z.string().trim().max(80).optional().or(z.literal("")),
  attachmentId: z.string().trim().optional().or(z.literal("")),
  sourcePath: z.string().trim().max(200).optional(),
  website: z.string().max(0).optional(), // honeypot
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: "Please accept the Privacy Policy consent to subscribe." }),
  }),
  website: z.string().max(0).optional(),
});

export const jobApplicationSchema = z.object({
  jobId: z.string().trim().min(1),
  fullName: z.string().trim().min(2, "Full name is required.").max(100),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().trim().min(7, "Enter a valid phone number.").max(24),
  location: z.string().trim().max(120).optional().or(z.literal("")),
  portfolioUrl: z.string().trim().url("Enter a valid URL (https://...)").optional().or(z.literal("")),
  experienceYrs: z.string().trim().max(40).optional().or(z.literal("")),
  coverNote: z.string().trim().min(20, "Please add a short cover note (min 20 characters).").max(3000),
  resumeFileId: z.string().trim().optional().or(z.literal("")),
  website: z.string().max(0).optional(),
});

export const tenderSchema = z.object({
  title: z.string().trim().min(5).max(200),
  department: z.string().trim().min(3).max(160),
  referenceNumber: z.string().trim().min(3).max(100),
  state: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(100),
  summary: z.string().trim().min(10).max(600),
  description: z.string().trim().min(15).max(8000),
  eligibility: z.string().trim().max(2000).optional().or(z.literal("")),
  estimatedValue: z.string().trim().max(80).optional().or(z.literal("")),
  publishedDate: z.string().min(4),
  closingDate: z.string().min(4),
  officialUrl: z
    .string()
    .trim()
    .url("Official portal URL must be a valid https:// or http:// link.")
    .refine((u) => u.startsWith("https://") || u.startsWith("http://"), "Use http/https URL."),
  status: z.enum(["OPEN", "CLOSING_SOON", "CLOSED", "ARCHIVED"]).default("OPEN"),
  isVerified: z.boolean().default(false),
  isDemo: z.boolean().default(true),
  isPublished: z.boolean().default(false),
});

export const articleSchema = z.object({
  title: z.string().trim().min(5).max(180),
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().trim().min(30).max(30000),
  category: z.enum([
    "AI_TRENDS",
    "SOFTWARE_DEVELOPMENT",
    "TECHNOLOGY_INNOVATION",
    "DIGITAL_TRANSFORMATION",
    "BUSINESS_AUTOMATION",
    "TUTORIAL",
    "CASE_STUDY",
  ]),
  tags: z.array(z.string().trim().min(1).max(32)).max(10).default([]),
  readTimeMins: z.coerce.number().int().min(1).max(60).default(5),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  isDemo: z.boolean().default(false),
  authorLabel: z.string().trim().max(80).default("Noryvanta Editorial Team"),
  seoTitle: z.string().trim().max(120).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(220).optional().or(z.literal("")),
});

export const jobPostingSchema = z.object({
  title: z.string().trim().min(3).max(140),
  department: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "HYBRID"]),
  experience: z.string().trim().min(1).max(60),
  description: z.string().trim().min(20).max(6000),
  responsibilities: z.array(z.string().trim().min(2).max(200)).min(1),
  requiredSkills: z.array(z.string().trim().min(1).max(60)).min(1),
  isActive: z.boolean().default(true),
  isDemo: z.boolean().default(false),
  closingDate: z.string().optional().or(z.literal("")),
});

export const serviceUpdateSchema = z.object({
  title: z.string().trim().min(2).max(120),
  shortDescription: z.string().trim().min(10).max(320),
  fullDescription: z.string().trim().min(20).max(6000),
  iconName: z.string().trim().min(2).max(50),
  category: z.string().trim().min(2).max(60),
  capabilities: z.array(z.string().trim().min(1)).default([]),
  deliverables: z.array(z.string().trim().min(1)).default([]),
  sortOrder: z.coerce.number().int().min(0).max(100).default(0),
  isFeatured: z.boolean().default(true),
  isPublished: z.boolean().default(true),
});

const optionalHttpsUrl = (label: string) =>
  z
    .string()
    .trim()
    .max(300)
    .refine(
      (val) => {
        if (val === "") return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === "https:" && Boolean(parsed.hostname);
        } catch {
          return false;
        }
      },
      `${label} must be a valid https:// URL.`
    );

export const siteSettingsSchema = z.object({
  brandName: z.string().trim().min(2).max(60),
  companyName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(160),
  legalCompanyName: z.string().trim().max(180),
  cin: z.string().trim().max(60),
  gstin: z.string().trim().max(60),
  registeredAddress: z.string().trim().max(400),
  officialEmail: z.string().trim().max(120),
  businessPhone: z.string().trim().max(60),
  incorporationDate: z.string().trim().max(80),
  legalVerified: z.boolean().default(false),
  googleMapsEmbedUrl: z
    .string()
    .trim()
    .max(600)
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("https://www.google.com/maps/embed") ||
        val.startsWith("https://maps.google.com/"),
      "Only official Google Maps embed URLs are permitted."
    ),
  googleMapsDirectionsUrl: optionalHttpsUrl("Google Maps directions URL"),
  gaMeasurementId: z
    .string()
    .trim()
    .max(40)
    .refine((val) => val === "" || /^G-[A-Z0-9]+$/i.test(val), "Use format G-XXXXXXXXXX."),
  seoTitle: z.string().trim().max(160),
  seoDescription: z.string().trim().max(300),
  seoKeywords: z.string().trim().max(500),
  linkedinUrl: optionalHttpsUrl("LinkedIn URL"),
  youtubeUrl: optionalHttpsUrl("YouTube URL"),
  instagramUrl: optionalHttpsUrl("Instagram URL"),
  facebookUrl: optionalHttpsUrl("Facebook URL"),
  twitterUrl: optionalHttpsUrl("X (Twitter) URL"),
  githubUrl: optionalHttpsUrl("GitHub URL"),
  linkedinEnabled: z.boolean().default(false),
  youtubeEnabled: z.boolean().default(false),
  instagramEnabled: z.boolean().default(false),
  facebookEnabled: z.boolean().default(false),
  twitterEnabled: z.boolean().default(false),
  githubEnabled: z.boolean().default(false),
  whatsappEnabled: z.boolean().default(true),
  whatsappNumber: z
    .string()
    .trim()
    .max(24)
    .refine(
      (val) => val === "" || /^\+?\d[\d\s-]{8,20}$/.test(val),
      "Enter a valid international WhatsApp phone number (e.g., +91 7507897697)."
    ),
  whatsappMessage: z.string().trim().max(300),
});

export const policyUpdateSchema = z.object({
  title: z.string().trim().min(3).max(140),
  summary: z.string().trim().min(10).max(400),
  content: z.string().trim().min(30).max(40000),
  lastReviewed: z.string().trim().min(2).max(80),
  isPublished: z.boolean().default(true),
});

export const supportTicketSchema = z.object({
  subject: z.string().trim().min(4).max(140),
  message: z.string().trim().min(10).max(3000),
  priority: z.enum(["Low", "Normal", "High"]).default("Normal"),
});
