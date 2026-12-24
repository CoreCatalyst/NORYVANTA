import { prisma } from "@/lib/prisma";
import {
  DEFAULT_ARTICLES,
  DEFAULT_DEMO_TENDERS,
  DEFAULT_JOBS,
  DEFAULT_POLICIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/default-data";
import type {
  ArticleCategory,
  EmploymentType,
  PublishStatus,
  TenderStatus,
} from "@prisma/client";

export interface SiteSettingsDTO {
  id: string;
  brandName: string;
  companyName: string;
  tagline: string;
  legalCompanyName: string;
  cin: string;
  gstin: string;
  registeredAddress: string;
  officialEmail: string;
  businessPhone: string;
  incorporationDate: string;
  legalVerified: boolean;
  googleMapsEmbedUrl: string;
  googleMapsDirectionsUrl: string;
  gaMeasurementId: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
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
}

export interface ServiceDTO {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  iconName: string;
  category: string;
  capabilities: string[];
  deliverables: string[];
  sortOrder: number;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface TenderDTO {
  id: string;
  slug: string;
  title: string;
  department: string;
  referenceNumber: string;
  state: string;
  location: string;
  category: string;
  summary: string;
  description: string;
  eligibility: string | null;
  estimatedValue: string | null;
  publishedDate: string;
  closingDate: string;
  officialUrl: string;
  status: TenderStatus;
  isVerified: boolean;
  isDemo: boolean;
  isPublished: boolean;
  documents?: { id: string; title: string; fileId: string; originalName: string; sizeBytes: number }[];
  updates?: { id: string; title: string; note: string; createdAt: string }[];
}

export interface ArticleDTO {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: ArticleCategory;
  tags: string[];
  readTimeMins: number;
  status: PublishStatus;
  isDemo: boolean;
  authorLabel: string;
  publishedAt: string | null;
}

export interface JobDTO {
  id: string;
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: EmploymentType;
  experience: string;
  description: string;
  responsibilities: string[];
  requiredSkills: string[];
  isActive: boolean;
  isDemo: boolean;
  closingDate: string | null;
}

export interface PolicyDTO {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  sortOrder: number;
  lastReviewed: string;
  isPublished: boolean;
}

export async function getSiteSettings(): Promise<SiteSettingsDTO> {
  if (!process.env.DATABASE_URL) return DEFAULT_SITE_SETTINGS;
  try {
    const row = await prisma.siteSetting.findUnique({ where: { id: "default" } });
    if (!row) return DEFAULT_SITE_SETTINGS;
    return { ...row };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getPublishedServices(): Promise<ServiceDTO[]> {
  if (!process.env.DATABASE_URL) {
    return DEFAULT_SERVICES.map((s, idx) => ({ ...s, id: `default-svc-${idx + 1}` }));
  }
  try {
    const rows = await prisma.service.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length === 0) {
      return DEFAULT_SERVICES.map((s, idx) => ({ ...s, id: `default-svc-${idx + 1}` }));
    }
    return rows;
  } catch {
    return DEFAULT_SERVICES.map((s, idx) => ({ ...s, id: `default-svc-${idx + 1}` }));
  }
}

export async function getServiceBySlug(slug: string): Promise<ServiceDTO | null> {
  const all = await getPublishedServices();
  return all.find((s) => s.slug === slug) ?? null;
}

export async function getPublishedTenders(filters?: {
  q?: string;
  state?: string;
  department?: string;
  category?: string;
  status?: string;
  closingBefore?: string;
}): Promise<{ tenders: TenderDTO[]; isFallback: boolean }> {
  const fallback = (): TenderDTO[] =>
    DEFAULT_DEMO_TENDERS.map((t, idx) => ({
      ...t,
      id: `demo-tender-${idx + 1}`,
      documents: [],
      updates: [],
    }));

  const applyClientFilter = (items: TenderDTO[]): TenderDTO[] => {
    return items.filter((item) => {
      if (filters?.q) {
        const q = filters.q.toLowerCase();
        const hay = `${item.title} ${item.department} ${item.referenceNumber} ${item.category} ${item.location} ${item.state}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters?.state && filters.state !== "all" && item.state !== filters.state) return false;
      if (filters?.department && filters.department !== "all" && item.department !== filters.department) {
        return false;
      }
      if (filters?.category && filters.category !== "all" && item.category !== filters.category) {
        return false;
      }
      if (filters?.status && filters.status !== "all" && item.status !== filters.status) {
        return false;
      }
      if (filters?.closingBefore) {
        const limit = new Date(filters.closingBefore);
        if (!Number.isNaN(limit.getTime()) && new Date(item.closingDate) > limit) return false;
      }
      return true;
    });
  };

  if (!process.env.DATABASE_URL) {
    return { tenders: applyClientFilter(fallback()), isFallback: true };
  }

  try {
    const rows = await prisma.governmentTender.findMany({
      where: { isPublished: true },
      orderBy: [{ status: "asc" }, { closingDate: "asc" }],
      include: {
        documents: {
          include: {
            file: { select: { id: true, originalName: true, sizeBytes: true } },
          },
        },
        updates: { orderBy: { createdAt: "desc" } },
      },
    });
    if (rows.length === 0) {
      return { tenders: applyClientFilter(fallback()), isFallback: true };
    }
    const mapped: TenderDTO[] = rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      department: r.department,
      referenceNumber: r.referenceNumber,
      state: r.state,
      location: r.location,
      category: r.category,
      summary: r.summary,
      description: r.description,
      eligibility: r.eligibility,
      estimatedValue: r.estimatedValue,
      publishedDate: r.publishedDate.toISOString(),
      closingDate: r.closingDate.toISOString(),
      officialUrl: r.officialUrl,
      status: r.status,
      isVerified: r.isVerified,
      isDemo: r.isDemo,
      isPublished: r.isPublished,
      documents: r.documents.map((d) => ({
        id: d.id,
        title: d.title,
        fileId: d.fileId,
        originalName: d.file.originalName,
        sizeBytes: d.file.sizeBytes,
      })),
      updates: r.updates.map((u) => ({
        id: u.id,
        title: u.title,
        note: u.note,
        createdAt: u.createdAt.toISOString(),
      })),
    }));
    return { tenders: applyClientFilter(mapped), isFallback: false };
  } catch {
    return { tenders: applyClientFilter(fallback()), isFallback: true };
  }
}

export async function getTenderBySlug(slug: string): Promise<TenderDTO | null> {
  const { tenders } = await getPublishedTenders();
  return tenders.find((t) => t.slug === slug) ?? null;
}

export async function getPublishedArticles(filters?: {
  q?: string;
  category?: string;
}): Promise<ArticleDTO[]> {
  const fallback = (): ArticleDTO[] =>
    DEFAULT_ARTICLES.map((a, idx) => ({ ...a, id: `demo-art-${idx + 1}` }));

  let items: ArticleDTO[];
  if (!process.env.DATABASE_URL) {
    items = fallback();
  } else {
    try {
      const rows = await prisma.article.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
      });
      items =
        rows.length > 0
          ? rows.map((r) => ({
              id: r.id,
              slug: r.slug,
              title: r.title,
              excerpt: r.excerpt,
              content: r.content,
              category: r.category,
              tags: r.tags,
              readTimeMins: r.readTimeMins,
              status: r.status,
              isDemo: r.isDemo,
              authorLabel: r.authorLabel,
              publishedAt: r.publishedAt ? r.publishedAt.toISOString() : null,
            }))
          : fallback();
    } catch {
      items = fallback();
    }
  }

  return items.filter((a) => {
    if (filters?.category && filters.category !== "all" && a.category !== filters.category) {
      return false;
    }
    if (filters?.q) {
      const q = filters.q.toLowerCase();
      const hay = `${a.title} ${a.excerpt} ${a.tags.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export async function getArticleBySlug(slug: string): Promise<ArticleDTO | null> {
  const all = await getPublishedArticles();
  return all.find((a) => a.slug === slug) ?? null;
}

export async function getActiveJobs(): Promise<JobDTO[]> {
  const fallback = (): JobDTO[] =>
    DEFAULT_JOBS.map((j, idx) => ({ ...j, id: `demo-job-${idx + 1}`, closingDate: null }));

  if (!process.env.DATABASE_URL) return fallback();
  try {
    const rows = await prisma.jobPosting.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    });
    if (rows.length === 0) return fallback();
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      department: r.department,
      location: r.location,
      employmentType: r.employmentType,
      experience: r.experience,
      description: r.description,
      responsibilities: r.responsibilities,
      requiredSkills: r.requiredSkills,
      isActive: r.isActive,
      isDemo: r.isDemo,
      closingDate: r.closingDate ? r.closingDate.toISOString() : null,
    }));
  } catch {
    return fallback();
  }
}

export async function getJobBySlug(slug: string): Promise<JobDTO | null> {
  const all = await getActiveJobs();
  return all.find((j) => j.slug === slug) ?? null;
}

export async function getPublishedPolicies(): Promise<PolicyDTO[]> {
  const fallback = (): PolicyDTO[] =>
    DEFAULT_POLICIES.map((p, idx) => ({
      ...p,
      id: `default-pol-${idx + 1}`,
      lastReviewed: "Pending Legal Review",
      isPublished: true,
    }));

  if (!process.env.DATABASE_URL) return fallback();
  try {
    const rows = await prisma.legalPolicy.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length === 0) return fallback();
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      summary: r.summary,
      content: r.content,
      sortOrder: r.sortOrder,
      lastReviewed: r.lastReviewed,
      isPublished: r.isPublished,
    }));
  } catch {
    return fallback();
  }
}

export async function getActiveCompanyProfilePdf(): Promise<{
  id: string;
  title: string;
  version: string;
  description: string | null;
  fileId: string;
  originalName: string;
  sizeBytes: number;
  publishedAt: string;
} | null> {
  if (!process.env.DATABASE_URL) return null;
  try {
    const asset = await prisma.companyProfileAsset.findFirst({
      where: { isActive: true },
      orderBy: { publishedAt: "desc" },
      include: { file: true },
    });
    if (!asset) return null;
    return {
      id: asset.id,
      title: asset.title,
      version: asset.version,
      description: asset.description,
      fileId: asset.fileId,
      originalName: asset.file.originalName,
      sizeBytes: asset.file.sizeBytes,
      publishedAt: asset.publishedAt.toISOString(),
    };
  } catch {
    return null;
  }
}
