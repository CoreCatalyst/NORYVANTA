import type {
  ArticleCategory,
  EmploymentType,
  PublishStatus,
  TenderStatus,
} from "@prisma/client";

export const OFFICIAL_GOVERNMENT_PORTALS = [
  {
    name: "Central Public Procurement Portal (CPPP)",
    url: "https://eprocure.gov.in/eprocure/app",
    scope: "Central Government Ministries, Departments & CPSUs",
    type: "National e-Procurement",
  },
  {
    name: "Government e-Marketplace (GeM)",
    url: "https://gem.gov.in/",
    scope: "IT Services, Software Products & Cloud Procurement",
    type: "Direct & Bid Portal",
  },
  {
    name: "eTenders NIC Portal",
    url: "https://etenders.gov.in/eprocure/app",
    scope: "State & Central Government e-Tendering Platform",
    type: "NIC e-Procurement",
  },
  {
    name: "MahaTenders (Maharashtra)",
    url: "https://mahatenders.gov.in/nicgep/app",
    scope: "Government of Maharashtra Departments & Agencies",
    type: "State Portal",
  },
  {
    name: "Karnataka Public Procurement Portal",
    url: "https://kppp.karnataka.gov.in/",
    scope: "Government of Karnataka Procurement Portal",
    type: "State Portal",
  },
  {
    name: "eProcure Uttar Pradesh",
    url: "https://etender.up.nic.in/nicgep/app",
    scope: "Government of Uttar Pradesh Departments",
    type: "State Portal",
  },
];

import { COMPANY_CONFIG } from "@/lib/company-config";
import { businessContact, socialLinks } from "@/lib/social-config";

export const DEFAULT_SITE_SETTINGS = {
  id: "default",
  brandName: COMPANY_CONFIG.brandName,
  companyName: COMPANY_CONFIG.companyName,
  tagline: COMPANY_CONFIG.tagline,
  legalCompanyName: COMPANY_CONFIG.companyName,
  cin: COMPANY_CONFIG.cin,
  gstin: COMPANY_CONFIG.gstin,
  registeredAddress: COMPANY_CONFIG.address,
  officialEmail: COMPANY_CONFIG.email,
  businessPhone: COMPANY_CONFIG.phone,
  incorporationDate: COMPANY_CONFIG.incorporationDate,
  legalVerified: false,
  googleMapsEmbedUrl: "",
  googleMapsDirectionsUrl: businessContact.mapsUrl,
  gaMeasurementId: "",
  seoTitle: COMPANY_CONFIG.displayTitle,
  seoDescription: COMPANY_CONFIG.description,
  seoKeywords: COMPANY_CONFIG.seoKeywords,
  linkedinUrl: socialLinks.linkedin,
  youtubeUrl: socialLinks.youtube,
  instagramUrl: socialLinks.instagram,
  facebookUrl: socialLinks.facebook,
  twitterUrl: socialLinks.x,
  githubUrl: socialLinks.github,
  linkedinEnabled: false,
  youtubeEnabled: false,
  instagramEnabled: false,
  facebookEnabled: false,
  twitterEnabled: false,
  githubEnabled: false,
  whatsappEnabled: true,
  whatsappNumber: businessContact.whatsapp,
  whatsappMessage: businessContact.whatsappMessage,
};

export interface SeedService {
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

export const DEFAULT_SERVICES: SeedService[] = [
  {
    slug: "web-development",
    title: "Web Development",
    shortDescription:
      "Fast, accessible, SEO-ready corporate websites, portals, and full-stack web applications engineered for scale.",
    fullDescription:
      "We architect and deliver modern web platforms using TypeScript, Next.js, React, and resilient API backends. Every engagement prioritizes Core Web Vitals, accessibility, maintainability, and clean information architecture aligned with business goals.",
    iconName: "Globe",
    category: "Engineering",
    capabilities: [
      "Corporate & enterprise websites",
      "Full-stack web applications (Next.js / React)",
      "E-commerce & digital ordering platforms",
      "Role-based admin & customer portals",
      "Technical SEO & Core Web Vitals engineering",
    ],
    deliverables: [
      "Responsive design system & UI implementation",
      "API integration & database schema",
      "Automated validation & security headers",
      "Deployment runbook & handover documentation",
    ],
    sortOrder: 1,
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "mobile-app-development",
    title: "Mobile App Development",
    shortDescription:
      "Cross-platform and native Android & iOS applications built for reliability, performance, and intuitive workflows.",
    fullDescription:
      "From field-operations utilities to customer-facing platforms, we engineer mobile applications with offline resilience, secure authentication, smooth navigation, and seamless API synchronization across Android and iOS ecosystems.",
    iconName: "Smartphone",
    category: "Engineering",
    capabilities: [
      "Android & iOS application architecture",
      "Cross-platform React Native & Flutter builds",
      "Offline-first data sync & push notifications",
      "Secure biometric & OAuth authentication",
      "App Store & Play Store release readiness",
    ],
    deliverables: [
      "Interactive mobile wireframes & prototypes",
      "Production source code & API contracts",
      "Device compatibility & QA test report",
      "Store submission checklist & support plan",
    ],
    sortOrder: 2,
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "custom-software-development",
    title: "Custom Software Development",
    shortDescription:
      "Bespoke enterprise systems, workflow engines, and internal tools tailored around your exact operating model.",
    fullDescription:
      "When off-the-shelf software introduces friction, we engineer tailored platforms built specifically for your processes, compliance rules, and integration landscape—with modular architecture designed for multi-year evolution.",
    iconName: "Code2",
    category: "Engineering",
    capabilities: [
      "ERP, CRM & workflow automation modules",
      "Multi-tenant enterprise platforms",
      "Legacy system modernization & re-architecture",
      "Audit logging & role-based access control",
      "Automated testing & CI/CD pipelines",
    ],
    deliverables: [
      "Architecture blueprint & data model",
      "Modular, documented codebase",
      "Integration & regression test suites",
      "Operations & maintenance playbook",
    ],
    sortOrder: 3,
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "ai-machine-learning-solutions",
    title: "AI & Machine Learning Solutions",
    shortDescription:
      "Practical AI integrations, intelligent document workflows, copilots, and predictive models grounded in real business value.",
    fullDescription:
      "We help organizations adopt AI safely and pragmatically—focusing on retrieval-augmented knowledge assistants, structured document extraction, intelligent triage, forecasting models, and human-in-the-loop workflow automation with strict data privacy controls.",
    iconName: "BrainCircuit",
    category: "AI & Data",
    capabilities: [
      "Enterprise AI assistants & RAG knowledge hubs",
      "Document intelligence & OCR extraction pipelines",
      "Predictive forecasting & anomaly detection",
      "LLM evaluation, guardrails & prompt engineering",
      "Workflow automation with human review gates",
    ],
    deliverables: [
      "Feasibility & data readiness assessment",
      "Evaluated model/API integration service",
      "Monitoring, fallback & privacy controls",
      "Team enablement & governance guidelines",
    ],
    sortOrder: 4,
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "saas-product-development",
    title: "SaaS Product Development",
    shortDescription:
      "End-to-end engineering for subscription software products—from MVP validation to multi-tenant cloud scale.",
    fullDescription:
      "We partner with founders and enterprises to design, launch, and scale SaaS products. Our engineering foundations cover tenant isolation, subscription lifecycle hooks, analytics dashboards, API extensibility, and clean UX that improves retention.",
    iconName: "Layers",
    category: "Products",
    capabilities: [
      "Multi-tenant architecture & tenant isolation",
      "MVP scoping & rapid iterative delivery",
      "Subscription billing & metering readiness",
      "Admin consoles & customer onboarding flows",
      "Usage analytics & self-serve documentation",
    ],
    deliverables: [
      "Product architecture & MVP roadmap",
      "Production SaaS web application",
      "Onboarding, RBAC & audit trail modules",
      "Observability & scaling guidelines",
    ],
    sortOrder: 5,
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "data-analytics-business-intelligence",
    title: "Data Analytics & Business Intelligence",
    shortDescription:
      "Interactive dashboards, ETL pipelines, predictive analytics, and automated executive reporting.",
    fullDescription:
      "Turn fragmented operational data into reliable decisions. We build clean data pipelines, centralized warehouses, KPI dashboards, and automated reporting systems so stakeholders always have trustworthy, real-time visibility.",
    iconName: "BarChart3",
    category: "AI & Data",
    capabilities: [
      "Executive & operational BI dashboards",
      "ETL/ELT data integration pipelines",
      "Automated recurring reporting workflows",
      "Predictive KPI & trend modeling",
      "Data quality checks & schema governance",
    ],
    deliverables: [
      "KPI framework & metric dictionary",
      "Automated ingestion & transformation pipelines",
      "Interactive dashboard views & exports",
      "Data validation & refresh schedules",
    ],
    sortOrder: 6,
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "cloud-solutions",
    title: "Cloud Solutions",
    shortDescription:
      "Resilient cloud architecture, containerization, CI/CD automation, backup strategy, and cost optimization.",
    fullDescription:
      "Whether migrating on-premise workloads or optimizing cloud-native deployments across AWS, Azure, or GCP, we emphasize security hardening, infrastructure as code, high availability, automated backups, and disciplined cost visibility.",
    iconName: "Cloud",
    category: "Infrastructure",
    capabilities: [
      "Cloud architecture & workload migration",
      "Docker containerization & orchestration",
      "CI/CD build & release automation",
      "Identity, IAM & network hardening",
      "Monitoring, backups & disaster recovery",
    ],
    deliverables: [
      "Target architecture & security review",
      "Automated deployment manifests",
      "Observability & alerting baseline",
      "Backup & recovery runbook",
    ],
    sortOrder: 7,
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "api-development-integration",
    title: "API Development & Integration",
    shortDescription:
      "Well-documented REST and webhook ecosystems connecting ERPs, payment gateways, CRMs, and partner platforms.",
    fullDescription:
      "Reliable integrations eliminate manual data entry and brittle spreadsheets. We design versioned, strongly validated APIs, webhook processors, retry queues, and secure third-party connectors backed by clear OpenAPI contracts.",
    iconName: "PlugZap",
    category: "Engineering",
    capabilities: [
      "RESTful API architecture & OpenAPI specs",
      "Payment, SMS, email & CRM integrations",
      "ERP & government portal connector design",
      "Rate limiting, auth keys & webhook verification",
      "Idempotency, retries & dead-letter handling",
    ],
    deliverables: [
      "Versioned API contract documentation",
      "Hardened integration middleware",
      "Request validation & error schema",
      "Integration test harness & logs",
    ],
    sortOrder: 8,
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "ui-ux-design",
    title: "UI/UX Design",
    shortDescription:
      "Clarity-first interfaces, reusable component libraries, accessible user flows, and modern enterprise design systems.",
    fullDescription:
      "Great engineering deserves calm, legible design. We translate complex enterprise workflows into intuitive layouts, structured typography, accessible contrast systems, and reusable Figma-to-code component libraries.",
    iconName: "Palette",
    category: "Design",
    capabilities: [
      "Information architecture & user journeys",
      "Interactive wireframes & clickable prototypes",
      "Design tokens & component systems",
      "WCAG AA accessibility & contrast audits",
      "Dashboard & data-table ergonomics",
    ],
    deliverables: [
      "User flow diagrams & wireframes",
      "Design token specification",
      "High-fidelity responsive UI screens",
      "Developer handoff specifications",
    ],
    sortOrder: 9,
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "it-consulting-digital-transformation",
    title: "IT Consulting & Digital Transformation",
    shortDescription:
      "Strategic technology roadmaps, architecture reviews, modernization planning, and governance guidance.",
    fullDescription:
      "We work alongside business and operations leaders to evaluate existing systems, identify high-leverage automation opportunities, mitigate technical debt, and phase practical transformation roadmaps that deliver measurable outcomes.",
    iconName: "Compass",
    category: "Advisory",
    capabilities: [
      "Digital readiness & workflow audits",
      "Technology stack & vendor evaluation",
      "System architecture & security reviews",
      "Phased modernization roadmaps",
      "RFP/tender technical scoping support",
    ],
    deliverables: [
      "Current-state findings & risk matrix",
      "Target architecture recommendation",
      "Prioritized implementation roadmap",
      "Effort estimation & governance model",
    ],
    sortOrder: 10,
    isFeatured: true,
    isPublished: true,
  },
];

export interface SeedTender {
  slug: string;
  title: string;
  department: string;
  referenceNumber: string;
  state: string;
  location: string;
  category: string;
  summary: string;
  description: string;
  eligibility: string;
  estimatedValue: string;
  publishedDate: string;
  closingDate: string;
  officialUrl: string;
  status: TenderStatus;
  isVerified: boolean;
  isDemo: boolean;
  isPublished: boolean;
}

// Clearly labeled DEMO/SAMPLE entries linking solely to real official government portals.
// Replace with verified live tenders via the Admin Dashboard before public launch.
export const DEFAULT_DEMO_TENDERS: SeedTender[] = [
  {
    slug: "demo-enterprise-web-portal-modernization",
    title: "SAMPLE: Integrated Citizen Service Web Portal Modernization",
    department: "Sample State IT & e-Governance Department (Demo Entry)",
    referenceNumber: "DEMO-REF-001",
    state: "Maharashtra",
    location: "Mumbai / Hybrid",
    category: "Web & Portal Development",
    summary:
      "Demonstration tender entry illustrating how verified web portal modernization opportunities appear inside the Noryvanta portal.",
    description:
      "This is a clearly labeled SAMPLE record included for interface demonstration only. It does not represent an active government bid. Administrators can edit, verify, link an official tender document PDF, or replace this entry with live tenders sourced from MahaTenders / CPPP.",
    eligibility:
      "Sample eligibility note: Verified eligibility requirements must be confirmed directly on the official government procurement portal.",
    estimatedValue: "Not Published (Demo)",
    publishedDate: "2026-12-10",
    closingDate: "2027-01-25",
    officialUrl: "https://mahatenders.gov.in/nicgep/app",
    status: "OPEN",
    isVerified: false,
    isDemo: true,
    isPublished: true,
  },
  {
    slug: "demo-cloud-data-analytics-dashboard",
    title: "SAMPLE: Cloud-Hosted MIS & Business Intelligence Analytics Platform",
    department: "Sample Public Infrastructure Agency (Demo Entry)",
    referenceNumber: "DEMO-REF-002",
    state: "Karnataka",
    location: "Bengaluru",
    category: "Data Analytics & BI",
    summary:
      "Demonstration entry showing layout, metadata fields, and deadline tracking for cloud BI and MIS procurement notices.",
    description:
      "This is a SAMPLE demonstration record—not an actual government tender. Replace or archive this item in the Admin Console after verifying active tenders directly through official portals such as GeM or Karnataka Public Procurement Portal.",
    eligibility:
      "Refer strictly to the official RFP document on the government portal for turnover, certification, and technical criteria.",
    estimatedValue: "Not Published (Demo)",
    publishedDate: "2026-12-14",
    closingDate: "2027-01-04",
    officialUrl: "https://kppp.karnataka.gov.in/",
    status: "CLOSING_SOON",
    isVerified: false,
    isDemo: true,
    isPublished: true,
  },
  {
    slug: "demo-ai-document-processing-workflow",
    title: "SAMPLE: AI-Assisted Document Digitization & Workflow Automation",
    department: "Sample Central Administrative Directorate (Demo Entry)",
    referenceNumber: "DEMO-REF-003",
    state: "Delhi (Central)",
    location: "New Delhi",
    category: "AI & Automation",
    summary:
      "Demonstration entry illustrating AI/automation tender classification, verification badges, and official source links.",
    description:
      "This record is populated purely to preview search, filtering, and detail pages. Noryvanta Global Private Limited (operating as NORYVANTA) is a private technology company and is not an official government tender portal. Always validate dates, corrigenda, and submission procedures on the official portal URL.",
    eligibility:
      "Verify bid security, EMD exemptions, and technical qualification norms strictly from the issuing authority.",
    estimatedValue: "Not Published (Demo)",
    publishedDate: "2026-12-02",
    closingDate: "2027-01-30",
    officialUrl: "https://eprocure.gov.in/eprocure/app",
    status: "OPEN",
    isVerified: false,
    isDemo: true,
    isPublished: true,
  },
  {
    slug: "demo-mobile-field-inspection-app",
    title: "SAMPLE: Android & iOS Field Inspection & Reporting Mobile Application",
    department: "Sample Urban Development Authority (Demo Entry)",
    referenceNumber: "DEMO-REF-004",
    state: "Uttar Pradesh",
    location: "Lucknow",
    category: "Mobile App Development",
    summary:
      "Demonstration listing for mobile app development opportunities with NIC e-Procurement portal linking.",
    description:
      "SAMPLE record for UI preview only. Real tenders must be reviewed by an administrator, checked against corrigenda, and explicitly flagged as verified before removing the Demo label.",
    eligibility:
      "Verify official qualification terms directly on eProcure UP / NIC portal.",
    estimatedValue: "Not Published (Demo)",
    publishedDate: "2026-12-18",
    closingDate: "2027-02-12",
    officialUrl: "https://etender.up.nic.in/nicgep/app",
    status: "OPEN",
    isVerified: false,
    isDemo: true,
    isPublished: true,
  },
  {
    slug: "demo-gem-managed-software-services",
    title: "SAMPLE: Annual Application Maintenance & API Integration Services",
    department: "Sample Public Sector Enterprise (Demo Entry)",
    referenceNumber: "DEMO-REF-005",
    state: "Pan India",
    location: "Remote / On-site",
    category: "IT Consulting & Support",
    summary:
      "Demonstration record linked to GeM showcasing completed/closed status handling and archive filtering.",
    description:
      "SAMPLE demonstration listing showing the Closed tender lifecycle state. Administrators can transition tenders across Open, Closing Soon, Closed, and Archived inside the Noryvanta Admin Console.",
    eligibility: "Check official GeM bid documents for verified eligibility criteria.",
    estimatedValue: "Not Published (Demo)",
    publishedDate: "2026-10-15",
    closingDate: "2026-11-30",
    officialUrl: "https://gem.gov.in/",
    status: "CLOSED",
    isVerified: false,
    isDemo: true,
    isPublished: true,
  },
];

export interface SeedArticle {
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
  publishedAt: string;
}

export const DEFAULT_ARTICLES: SeedArticle[] = [
  {
    slug: "practical-ai-adoption-for-growing-enterprises",
    title: "Practical AI Adoption: Moving Beyond Pilots to Measurable Workflows",
    excerpt:
      "A grounded framework for integrating retrieval-augmented assistants, document automation, and human-in-the-loop review into real operations.",
    content: `## Moving From Experimentation to Operational Value

Many organizations start AI initiatives with open-ended proofs of concept that struggle to reach production. Sustainable adoption begins by targeting repetitive, high-friction workflows where inputs, review criteria, and success metrics are clear.

### 1. Anchor on Workflow Bottlenecks
Look for processes where teams spend significant time summarizing documents, classifying requests, or reconciling structured records across systems.

### 2. Design Human-in-the-Loop Controls
Enterprise systems require auditability. Pair automated suggestions with clear confidence indicators, source citations, and explicit approval steps before downstream records are updated.

### 3. Protect Data Boundaries
Evaluate where data is processed, enforce role-based access rules prior to retrieval, avoid logging sensitive payloads, and maintain a fallback path when upstream AI services are unavailable.

### 4. Measure Reliability Continuously
Track accuracy on representative test cases, reviewer override rates, latency, and cost per completed task—not just demo impressions.

*Note: Sample editorial article published for the Noryvanta Knowledge Centre preview. Articles can be edited or authored inside the Admin Console.*`,
    category: "AI_TRENDS",
    tags: ["AI", "Automation", "Enterprise Architecture"],
    readTimeMins: 5,
    status: "PUBLISHED",
    isDemo: true,
    authorLabel: "Noryvanta Editorial Team",
    publishedAt: "2026-12-12",
  },
  {
    slug: "architecting-resilient-multi-tenant-saas-platforms",
    title: "Foundations of Resilient Multi-Tenant SaaS Architecture",
    excerpt:
      "Key decisions around tenant isolation, role-based access control, audit logging, and API versioning that prevent costly rewrites later.",
    content: `## Designing SaaS for Multi-Year Evolution

Launching quickly matters, yet cutting corners on foundational boundaries often forces disruptive rewrites once enterprise buyers evaluate your platform.

### Tenant Isolation Strategy
Decide early between row-level tenant scoping, schema-per-tenant, or dedicated databases based on customer compliance expectations and operational maturity. Enforce tenant checks inside centralized data access layers rather than scattering conditionals across UI components.

### Role-Based Access Control (RBAC) & Audit Trails
Separate authentication from authorization. Record administrative changes—role updates, data exports, configuration edits—in an immutable audit log so teams always have clear accountability.

### Observability & Predictable APIs
Version external APIs, validate every payload server-side, apply rate limits per caller, and emit structured error codes that simplify support and partner integrations.

*Note: Sample editorial article for preview purposes.*`,
    category: "SOFTWARE_DEVELOPMENT",
    tags: ["SaaS", "Architecture", "TypeScript"],
    readTimeMins: 6,
    status: "PUBLISHED",
    isDemo: true,
    authorLabel: "Noryvanta Editorial Team",
    publishedAt: "2026-12-08",
  },
  {
    slug: "building-trustworthy-executive-bi-dashboards",
    title: "Designing Executive BI Dashboards That People Actually Trust",
    excerpt:
      "Why metric definitions, data freshness indicators, and restraint in visual hierarchy outperform crowded wall-to-wall chart grids.",
    content: `## Clarity Over Visual Noise

An analytics dashboard succeeds when a decision-maker can answer three core questions in under ten seconds: what changed, why it matters, and what action follows.

### Standardize Metric Definitions
Disagreements in leadership meetings rarely stem from charting libraries—they come from competing definitions of active users, conversion, or turnaround time. Publish a shared metric glossary alongside your dashboard.

### Surface Freshness & Provenance
Always indicate when data was last refreshed and clearly distinguish simulated/forecast metrics from reconciled production figures.

### Prioritize Scannable Hierarchy
Pair a concise row of headline KPIs with focused trend charts and filterable detail tables rather than packing twelve competing visuals onto a single viewport.

*Note: Sample editorial article for preview purposes.*`,
    category: "TECHNOLOGY_INNOVATION",
    tags: ["Data Analytics", "BI", "Dashboards"],
    readTimeMins: 4,
    status: "PUBLISHED",
    isDemo: true,
    authorLabel: "Noryvanta Editorial Team",
    publishedAt: "2026-12-03",
  },
  {
    slug: "digital-transformation-checklist-for-operations",
    title: "A Pragmatic Digital Transformation Checklist for Mid-Size Teams",
    excerpt:
      "Phasing legacy modernization, cloud readiness, and workflow integration without disrupting day-to-day operations.",
    content: `## Modernize Incrementally, Not All at Once

High-risk big-bang replacements frequently stall midway. A phased approach captures measurable improvements early while keeping operational continuity intact.

1. **Map Current Workflows** — Document handoffs, spreadsheets, and duplicate data entry across departments.
2. **Stabilize Core Data** — Resolve master-data inconsistencies before connecting analytics or automation layers.
3. **Deliver Vertical Slices** — Ship one high-impact portal or integration end-to-end, collect feedback, and refine before expanding scope.
4. **Embed Security & Backups** — Treat access control, input validation, and recovery drills as baseline engineering work, not late-stage additions.

*Note: Sample editorial article for preview purposes.*`,
    category: "DIGITAL_TRANSFORMATION",
    tags: ["Transformation", "Strategy", "Cloud"],
    readTimeMins: 5,
    status: "PUBLISHED",
    isDemo: true,
    authorLabel: "Noryvanta Editorial Team",
    publishedAt: "2026-11-26",
  },
  {
    slug: "business-automation-patterns-with-apis-and-webhooks",
    title: "Connecting Siloed Tools: Automation Patterns Using APIs & Webhooks",
    excerpt:
      "How event-driven integrations, idempotency keys, and retry policies turn fragile manual workflows into dependable systems.",
    content: `## Eliminating Fragile Copy-Paste Workflows

Manual CSV transfers between CRM, ticketing, invoicing, and reporting tools create latency and silent errors. Event-driven integration patterns make data flow reliably.

### Design for Idempotency
Network retries happen. Use unique event identifiers so receiving webhooks twice never creates duplicate orders, invoices, or notifications.

### Validate and Queue Incoming Payloads
Authenticate webhook signatures, validate schemas strictly, acknowledge quickly, and process heavy work asynchronously with bounded retries and dead-letter visibility.

*Note: Sample editorial article for preview purposes.*`,
    category: "BUSINESS_AUTOMATION",
    tags: ["APIs", "Webhooks", "Automation"],
    readTimeMins: 4,
    status: "PUBLISHED",
    isDemo: true,
    authorLabel: "Noryvanta Editorial Team",
    publishedAt: "2026-11-18",
  },
];

export interface SeedJob {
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
}

export const DEFAULT_JOBS: SeedJob[] = [
  {
    slug: "senior-fullstack-nextjs-engineer",
    title: "Full-Stack Engineer (Next.js / TypeScript / PostgreSQL)",
    department: "Software Engineering",
    location: "Remote / India (Hybrid Optional)",
    employmentType: "FULL_TIME",
    experience: "3–6 years",
    description:
      "Join our core engineering practice to architect and ship responsive web platforms, enterprise dashboards, and multi-tenant SaaS products using TypeScript, Next.js App Router, Tailwind CSS, and PostgreSQL.",
    responsibilities: [
      "Design clean React/Next.js modules, Server Actions, and REST APIs.",
      "Model relational schemas and optimize queries in PostgreSQL with Prisma.",
      "Implement validation, RBAC security controls, and automated QA checks.",
      "Collaborate closely with design and product leads through delivery.",
    ],
    requiredSkills: ["TypeScript", "Next.js", "React", "PostgreSQL", "Prisma", "Tailwind CSS"],
    isActive: true,
    isDemo: true,
  },
  {
    slug: "ai-ml-application-engineer",
    title: "AI & Automation Engineer",
    department: "AI & Data Science",
    location: "Remote / India",
    employmentType: "FULL_TIME",
    experience: "2–5 years",
    description:
      "Build production-grade AI integrations, retrieval-augmented knowledge systems, document extraction workflows, and evaluation harnesses for enterprise clients.",
    responsibilities: [
      "Design RAG pipelines, structured extraction flows, and API guardrails.",
      "Evaluate model reliability, latency, and data privacy trade-offs.",
      "Integrate intelligent automation into existing web and enterprise systems.",
    ],
    requiredSkills: ["Python", "TypeScript", "LLM APIs", "RAG", "Vector Search", "SQL"],
    isActive: true,
    isDemo: true,
  },
  {
    slug: "ui-ux-product-designer",
    title: "UI/UX Product Designer (Design Systems)",
    department: "Design & Experience",
    location: "Remote / Hybrid",
    employmentType: "HYBRID",
    experience: "2–5 years",
    description:
      "Shape calm, accessible corporate websites, enterprise dashboards, and SaaS workflows grounded in clear typography, consistent spacing, and scalable design tokens.",
    responsibilities: [
      "Translate business requirements into wireframes, flows, and crisp UI systems.",
      "Maintain accessible contrast ratios and keyboard-friendly interaction specs.",
      "Partner with frontend engineers for pixel-accurate component delivery.",
    ],
    requiredSkills: ["Figma", "Design Systems", "Enterprise UX", "Accessibility (WCAG)", "Prototyping"],
    isActive: true,
    isDemo: true,
  },
  {
    slug: "cloud-devops-engineer",
    title: "Cloud & DevOps Specialist",
    department: "Cloud & Security",
    location: "Remote / India",
    employmentType: "CONTRACT",
    experience: "3–6 years",
    description:
      "Support secure cloud deployments, CI/CD automation, Docker containerization, monitoring, backup verification, and performance hardening across client workloads.",
    responsibilities: [
      "Build reproducible CI/CD pipelines and containerized deployment workflows.",
      "Harden IAM policies, TLS, secrets management, and database backups.",
      "Configure observability, uptime checks, and incident playbooks.",
    ],
    requiredSkills: ["Docker", "CI/CD", "Linux", "PostgreSQL Ops", "AWS / Azure / GCP", "Security"],
    isActive: true,
    isDemo: true,
  },
];

export interface SeedPolicy {
  slug: string;
  title: string;
  summary: string;
  content: string;
  sortOrder: number;
}

const LEGAL_REVIEW_DISCLAIMER =
  "> **Notice:** This document is an editable policy template provided for development and customization. It has **not** been reviewed by legal counsel and must be reviewed and approved by qualified legal professionals before public commercial release.\n\n";

export const DEFAULT_POLICIES: SeedPolicy[] = [
  {
    slug: "terms-and-conditions",
    title: "Terms & Conditions",
    summary: "General terms governing access to and use of the NORYVANTA website operated by Noryvanta Global Private Limited.",
    sortOrder: 1,
    content: `${LEGAL_REVIEW_DISCLAIMER}## 1. Acceptance of Terms
By accessing or using this website operated by **${COMPANY_CONFIG.companyName}** under the **${COMPANY_CONFIG.brandName}** brand (CIN: ${COMPANY_CONFIG.cin}; GSTIN: ${COMPANY_CONFIG.gstin}), you agree to be bound by these Terms & Conditions and all applicable laws.

## 2. Services & Project Engagements
Information published on this site is provided for general informational purposes. Specific project scopes, deliverables, timelines, warranties, and payment milestones are governed solely by separate executed Master Services Agreements (MSAs) or Statements of Work (SOWs).

## 3. Government Tender Information Disclaimer
Noryvanta Global Private Limited is a private technology organization operating under the **NORYVANTA** brand and is **not** affiliated with or operating as an official government tender portal. Users must verify all tender specifications, deadlines, corrigenda, and eligibility criteria directly on the official issuing government portal.

## 4. Acceptable Use
You agree not to attempt unauthorized access, transmit malicious payloads, scrape protected endpoints, submit false inquiries, or disrupt platform availability.

## 5. Limitation of Liability
To the extent permitted by applicable law, Noryvanta Global Private Limited disclaims liability for indirect or consequential damages arising from reliance on informational content published on this site.

## 6. Governing Law & Contact
These terms are subject to the laws applicable in the jurisdiction of the company's registered office (${COMPANY_CONFIG.address}). For questions, contact ${COMPANY_CONFIG.email}.`,
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    summary: "How we collect, process, store, and protect personal data submitted through forms, job applications, and portals.",
    sortOrder: 2,
    content: `${LEGAL_REVIEW_DISCLAIMER}## 1. Information We Collect
When you voluntarily interact with our forms or portals, we may collect:
- Contact and business details (name, email address, phone number, organization name).
- Project inquiry details, timelines, budgets, and uploaded brief attachments.
- Career application information and uploaded resumes/CVs.
- Newsletter subscription email addresses and consent timestamps.
- Technical security logs (hashed IP addresses for rate limiting and spam protection).

## 2. Purpose of Processing
We use collected data exclusively to respond to inquiries, prepare project proposals, evaluate job applications, distribute requested newsletters, maintain platform security, and meet legal obligations.

## 3. Data Storage & Retention
Uploaded files are validated and stored outside public web directories with restricted access controls. We retain records only as long as reasonably necessary for business, recruitment, or compliance purposes.

## 4. Your Rights
Subject to applicable data protection laws, you may request access, correction, or deletion of personal information submitted through this site, or withdraw newsletter consent at any time using the unsubscribe link or by writing to ${COMPANY_CONFIG.email}.

## 5. Third-Party Services
If optional analytics (e.g., Google Analytics) or embedded maps are enabled by the administrator, those services are loaded subject to your cookie preferences and the respective provider's privacy terms.`,
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    summary: "Details about strictly necessary session cookies, optional analytics preferences, and how to manage consent.",
    sortOrder: 3,
    content: `${LEGAL_REVIEW_DISCLAIMER}## 1. What Are Cookies?
Cookies are small text files stored in your browser to maintain essential site functionality, security, and—when consented—aggregate analytics.

## 2. Categories of Cookies Used
- **Strictly Necessary Cookies:** Required for secure authentication sessions (\`noryvanta_session\`), CSRF protection, and saving your cookie consent preference. These cannot be disabled without breaking portal features.
- **Analytics Cookies (Optional):** Only activated if you explicitly opt in and a valid analytics measurement ID is configured by the administrator.
- **Functional Preferences (Optional):** Remember non-sensitive interface filters and display preferences.

## 3. Managing Preferences
You can update or revoke your optional cookie choices at any time via the **Cookie Preferences** control in the website footer.`,
  },
  {
    slug: "refund-and-cancellation-policy",
    title: "Refund & Cancellation Policy",
    summary: "General policy outlining cancellations and refunds for contracted IT consulting, software, or SaaS engagements.",
    sortOrder: 4,
    content: `${LEGAL_REVIEW_DISCLAIMER}## 1. Custom Software & Consulting Services
All custom software development, consulting, UI/UX, and integration engagements are governed by milestones defined in the executed contract or Statement of Work (SOW). Fees for completed milestones, approved deliverables, or consumed engineering hours are generally non-refundable.

## 2. Cancellation Procedure
Cancellation requests must be submitted in writing to ${COMPANY_CONFIG.email} referencing the applicable agreement or invoice number. Work completed up to the effective termination date will be reconciled fairly per the governing agreement.

## 3. Future Subscription / SaaS Offerings
Where recurring SaaS subscriptions are offered, billing cycles, renewal notices, trial windows, and cancellation cutoffs will be specified clearly during checkout and inside the client agreement.`,
  },
  {
    slug: "intellectual-property-policy",
    title: "Intellectual Property Policy",
    summary: "Ownership terms covering Noryvanta brand assets, website content, code samples, and client project IP.",
    sortOrder: 5,
    content: `${LEGAL_REVIEW_DISCLAIMER}## 1. Brand Assets & Site Content
The **NORYVANTA** name, official phoenix emblem, wordmark, visual layout, original copy, and proprietary software components displayed on this website remain the intellectual property of Noryvanta Global Private Limited unless otherwise attributed.

## 2. Unauthorized Reuse
You may not copy, modify, redistribute, recolor, distort, or misrepresent official Noryvanta logos or branding without prior written authorization.

## 3. Client Project Deliverables
Intellectual property ownership, licensing of pre-existing libraries, and source code transfer for commissioned projects are explicitly defined in each client's executed agreement.`,
  },
  {
    slug: "disclaimer",
    title: "Disclaimer",
    summary: "Important disclosures regarding informational content, demo analytics data, and external government tender links.",
    sortOrder: 6,
    content: `${LEGAL_REVIEW_DISCLAIMER}## 1. Informational Purpose
Content on this site is intended as a general overview of NORYVANTA's engineering capabilities (operated by Noryvanta Global Private Limited) and does not constitute legal, financial, or regulatory advice.

## 2. Demo & Sample Data Disclosure
Interactive analytics dashboards, sample knowledge articles, sample job openings, and records marked **DEMO / SAMPLE** exist solely to demonstrate platform workflows and must not be interpreted as audited company metrics, actual revenue, certifications, or live official tender announcements.

## 3. External Links
Links to third-party portals—including official government procurement websites—are provided for convenience. Noryvanta Global Private Limited does not control or guarantee the accuracy, availability, or content of external websites.`,
  },
  {
    slug: "data-protection-policy",
    title: "Data Protection Policy",
    summary: "Technical and organizational safeguards applied to protect customer, applicant, and platform data.",
    sortOrder: 7,
    content: `${LEGAL_REVIEW_DISCLAIMER}## 1. Technical Safeguards
- Password hashing using bcrypt with strong cost factors.
- HttpOnly, SameSite session cookies backed by revocable server-side sessions.
- Role-based access control separating public users, clients, editors, and administrators.
- Strict server-side schema validation (Zod), origin checks, and rate limiting.
- File upload MIME/extension allowlists, magic-byte inspection, and isolated storage paths.

## 2. Operational Controls
Administrative changes are recorded in system audit logs. Sensitive credentials and environment secrets are stored exclusively in server-side environment variables and never committed to source control.

## 3. Incident Reporting
Suspected security issues or data protection concerns should be reported to ${COMPANY_CONFIG.email}.`,
  },
  {
    slug: "website-usage-policy",
    title: "Website Usage Policy",
    summary: "Standards for respectful, lawful, and secure interaction with public pages, forms, and portals.",
    sortOrder: 8,
    content: `${LEGAL_REVIEW_DISCLAIMER}## 1. Responsible Access
Visitors may browse public pages, read insights, review services, submit genuine business inquiries, and apply to open positions using accurate information.

## 2. Prohibited Activities
- Automated credential stuffing, vulnerability scanning, or denial-of-service attempts.
- Uploading executable files, malware, or copyrighted material without permission.
- Submitting fraudulent tender listings, impersonating officials, or spamming forms.

## 3. Enforcement
Noryvanta Global Private Limited reserves the right to rate-limit, block, suspend accounts, or remove content that violates this policy or applicable law.`,
  },
];

// Clearly marked DEMO data for interactive Data Analytics & BI showcase page
export const ANALYTICS_DEMO_MONTHLY_DATA = [
  { month: "Jul", revenueIdx: 42, efficiencyIdx: 61, automationHrs: 185, ticketsResolved: 312 },
  { month: "Aug", revenueIdx: 49, efficiencyIdx: 65, automationHrs: 224, ticketsResolved: 348 },
  { month: "Sep", revenueIdx: 54, efficiencyIdx: 70, automationHrs: 271, ticketsResolved: 391 },
  { month: "Oct", revenueIdx: 63, efficiencyIdx: 74, automationHrs: 318, ticketsResolved: 429 },
  { month: "Nov", revenueIdx: 71, efficiencyIdx: 79, automationHrs: 376, ticketsResolved: 468 },
  { month: "Dec", revenueIdx: 82, efficiencyIdx: 85, automationHrs: 440, ticketsResolved: 515 },
];

export const ANALYTICS_DEMO_CHANNEL_DATA = [
  { channel: "Web Portal", value: 38 },
  { channel: "Mobile App", value: 27 },
  { channel: "API Feeds", value: 21 },
  { channel: "Automated Jobs", value: 14 },
];

export const ANALYTICS_DEMO_KPI_DISTRIBUTION = [
  { quarter: "Q1", manual: 68, automated: 32 },
  { quarter: "Q2", manual: 54, automated: 46 },
  { quarter: "Q3", manual: 39, automated: 61 },
  { quarter: "Q4", manual: 24, automated: 76 },
];
