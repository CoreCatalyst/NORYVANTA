-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('SUPER_ADMIN', 'DIRECTOR', 'ADMIN', 'TENDER_MANAGER', 'TENDER_EXECUTIVE', 'FINANCE_MANAGER', 'DOCUMENT_MANAGER', 'VIEWER', 'EDITOR', 'CLIENT');

-- CreateEnum
CREATE TYPE "TenderPipelineStage" AS ENUM ('NEW_OPPORTUNITY', 'UNDER_REVIEW', 'ELIGIBILITY_CHECKING', 'BID_APPROVED', 'DOCUMENTS_PREPARATION', 'TECHNICAL_BID_READY', 'FINANCIAL_BID_READY', 'SUBMITTED', 'TECHNICAL_EVALUATION', 'FINANCIAL_EVALUATION', 'WON', 'LOST', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TenderSourceType" AS ENUM ('CENTRAL_GOVT', 'STATE_GOVT', 'MAHARASHTRA_GOVT', 'MUNICIPAL_CORP', 'GOVT_DEPARTMENT', 'PSU', 'GOVT_INSTITUTION', 'EDUCATIONAL_INSTITUTION', 'OTHER');

-- CreateEnum
CREATE TYPE "EligibilityResult" AS ENUM ('ELIGIBLE', 'POTENTIALLY_ELIGIBLE', 'NOT_ELIGIBLE', 'INFORMATION_REQUIRED');

-- CreateEnum
CREATE TYPE "BidDecision" AS ENUM ('PROCEED', 'REVIEW_REQUIRED', 'DO_NOT_BID');

-- CreateEnum
CREATE TYPE "ChecklistSection" AS ENUM ('TECHNICAL_BID', 'FINANCIAL_BID', 'SUPPORTING_DOCS', 'ELIGIBILITY_DOCS', 'DECLARATIONS', 'MANAGEMENT_APPROVAL');

-- CreateEnum
CREATE TYPE "VaultDocCategory" AS ENUM ('CERTIFICATE_OF_INCORPORATION', 'COMPANY_PAN', 'GST_CERTIFICATE', 'COMPANY_PROFILE', 'UDYAM_REGISTRATION', 'DPIIT_CERTIFICATE', 'BANK_DETAILS', 'CANCELLED_CHEQUE', 'AUDITED_FINANCIALS', 'ITR_DOCUMENTS', 'WORK_EXPERIENCE', 'TECHNICAL_CERTIFICATIONS', 'DIRECTOR_DETAILS', 'AUTHORIZATION_LETTERS', 'DSC_SUPPORTING', 'TENDER_SPECIFIC');

-- CreateEnum
CREATE TYPE "VaultDocStatus" AS ENUM ('PENDING_REVIEW', 'ACTIVE', 'EXPIRING_SOON', 'EXPIRED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('CLOSING_DATE', 'PRE_BID_MEETING', 'DOCUMENT_EXPIRY', 'EMD_PAYMENT', 'TECH_BID_DEADLINE', 'FIN_BID_DEADLINE', 'GENERAL');

-- CreateEnum
CREATE TYPE "ProcurementStatus" AS ENUM ('DRAFT', 'OPEN', 'CLOSED', 'AWARDED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TenderStatus" AS ENUM ('OPEN', 'CLOSING_SOON', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "InquiryStatus" AS ENUM ('NEW', 'CONTACTED', 'IN_DISCUSSION', 'PROPOSAL_SENT', 'WON', 'LOST');

-- CreateEnum
CREATE TYPE "InquiryType" AS ENUM ('CONTACT', 'PROJECT_QUOTE', 'WEB_MOBILE', 'AI_SAAS', 'DATA_ANALYTICS', 'TENDER_ALERT');

-- CreateEnum
CREATE TYPE "EmploymentType" AS ENUM ('FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'HYBRID');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('RECEIVED', 'SHORTLISTED', 'INTERVIEWING', 'REJECTED', 'HIRED');

-- CreateEnum
CREATE TYPE "ArticleCategory" AS ENUM ('AI_TRENDS', 'SOFTWARE_DEVELOPMENT', 'TECHNOLOGY_INNOVATION', 'DIGITAL_TRANSFORMATION', 'BUSINESS_AUTOMATION', 'TUTORIAL', 'CASE_STUDY');

-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'CLIENT',
    "companyName" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UploadedFile" (
    "id" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "isEncrypted" BOOLEAN NOT NULL DEFAULT false,
    "scanStatus" TEXT NOT NULL DEFAULT 'unconfigured',
    "uploadedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UploadedFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSetting" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "brandName" TEXT NOT NULL DEFAULT 'NORYVANTA',
    "companyName" TEXT NOT NULL DEFAULT 'Noryvanta Global Private Limited',
    "tagline" TEXT NOT NULL DEFAULT 'Innovating Today. Empowering Tomorrow.',
    "legalCompanyName" TEXT NOT NULL DEFAULT 'Noryvanta Global Private Limited',
    "cin" TEXT NOT NULL DEFAULT '[VERIFY FROM MCA CERTIFICATE]',
    "gstin" TEXT NOT NULL DEFAULT '27AAMCN2607B1ZQ',
    "registeredAddress" TEXT NOT NULL DEFAULT 'Plot No. 32, New Subhedar Road, Ayodhya Nagar, Nagpur - 440024, Maharashtra, India.',
    "officialEmail" TEXT NOT NULL DEFAULT 'support@noryvantaglobal.com',
    "businessPhone" TEXT NOT NULL DEFAULT '+91 7507897697',
    "incorporationDate" TEXT NOT NULL DEFAULT '',
    "legalVerified" BOOLEAN NOT NULL DEFAULT false,
    "googleMapsEmbedUrl" TEXT NOT NULL DEFAULT '',
    "googleMapsDirectionsUrl" TEXT NOT NULL DEFAULT '',
    "gaMeasurementId" TEXT NOT NULL DEFAULT '',
    "seoTitle" TEXT NOT NULL DEFAULT 'NORYVANTA | Global Technology Solutions',
    "seoDescription" TEXT NOT NULL DEFAULT 'NORYVANTA by Noryvanta Global Private Limited provides innovative AI, software development, SaaS, web and mobile application development, and data analytics solutions.',
    "seoKeywords" TEXT NOT NULL DEFAULT 'NORYVANTA, Noryvanta Global Private Limited, Global Technology Solutions, software development, AI, SaaS, web application development, mobile application development, data analytics, Nagpur, India',
    "linkedinUrl" TEXT NOT NULL DEFAULT '',
    "youtubeUrl" TEXT NOT NULL DEFAULT '',
    "instagramUrl" TEXT NOT NULL DEFAULT '',
    "facebookUrl" TEXT NOT NULL DEFAULT '',
    "twitterUrl" TEXT NOT NULL DEFAULT '',
    "githubUrl" TEXT NOT NULL DEFAULT '',
    "linkedinEnabled" BOOLEAN NOT NULL DEFAULT false,
    "youtubeEnabled" BOOLEAN NOT NULL DEFAULT false,
    "instagramEnabled" BOOLEAN NOT NULL DEFAULT false,
    "facebookEnabled" BOOLEAN NOT NULL DEFAULT false,
    "twitterEnabled" BOOLEAN NOT NULL DEFAULT false,
    "githubEnabled" BOOLEAN NOT NULL DEFAULT false,
    "whatsappEnabled" BOOLEAN NOT NULL DEFAULT true,
    "whatsappNumber" TEXT NOT NULL DEFAULT '+91 7507897697',
    "whatsappMessage" TEXT NOT NULL DEFAULT 'Hello NORYVANTA Team, I would like to know more about your technology services.',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompanyProfileAsset" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "description" TEXT,
    "fileId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompanyProfileAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Service" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "fullDescription" TEXT NOT NULL,
    "iconName" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "capabilities" TEXT[],
    "deliverables" TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isFeatured" BOOLEAN NOT NULL DEFAULT true,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GovernmentTender" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "referenceNumber" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "city" TEXT,
    "location" TEXT NOT NULL,
    "sourcePlatform" TEXT,
    "sourceType" "TenderSourceType" NOT NULL DEFAULT 'OTHER',
    "category" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "eligibility" TEXT,
    "estimatedValue" TEXT,
    "estimatedValueNumeric" DECIMAL(15,2),
    "tenderFee" TEXT,
    "emdAmount" DECIMAL(15,2),
    "emdStatus" TEXT DEFAULT 'Not Paid',
    "publishedDate" TIMESTAMP(3) NOT NULL,
    "closingDate" TIMESTAMP(3) NOT NULL,
    "preBidDate" TIMESTAMP(3),
    "techBidDeadline" TIMESTAMP(3),
    "finBidDeadline" TIMESTAMP(3),
    "officialUrl" TEXT NOT NULL,
    "status" "TenderStatus" NOT NULL DEFAULT 'OPEN',
    "pipelineStage" "TenderPipelineStage" NOT NULL DEFAULT 'NEW_OPPORTUNITY',
    "eligibilityStatus" "EligibilityResult" NOT NULL DEFAULT 'INFORMATION_REQUIRED',
    "eligibilityNotes" TEXT,
    "requiredTurnoverInr" DECIMAL(15,2),
    "requiredMinYears" INTEGER,
    "requiresGst" BOOLEAN NOT NULL DEFAULT true,
    "requiresPan" BOOLEAN NOT NULL DEFAULT true,
    "requiresUdyam" BOOLEAN NOT NULL DEFAULT false,
    "requiresDpiit" BOOLEAN NOT NULL DEFAULT false,
    "requiredCertifications" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "requiredGeography" TEXT,
    "bidDecision" "BidDecision",
    "decisionScore" INTEGER,
    "decisionReason" TEXT,
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "submissionPortal" TEXT,
    "submissionRef" TEXT,
    "submittedAt" TIMESTAMP(3),
    "bidValueNumeric" DECIMAL(15,2),
    "awardedValueNumeric" DECIMAL(15,2),
    "resultSummary" TEXT,
    "remarks" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isDemo" BOOLEAN NOT NULL DEFAULT true,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GovernmentTender_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TenderDocument" (
    "id" TEXT NOT NULL,
    "tenderId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "fileId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TenderDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TenderUpdate" (
    "id" TEXT NOT NULL,
    "tenderId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TenderUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Article" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "category" "ArticleCategory" NOT NULL,
    "tags" TEXT[],
    "readTimeMins" INTEGER NOT NULL DEFAULT 5,
    "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED',
    "isDemo" BOOLEAN NOT NULL DEFAULT true,
    "authorId" TEXT,
    "authorLabel" TEXT NOT NULL DEFAULT 'Noryvanta Editorial Team',
    "publishedAt" TIMESTAMP(3),
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Article_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobPosting" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "employmentType" "EmploymentType" NOT NULL DEFAULT 'FULL_TIME',
    "experience" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "responsibilities" TEXT[],
    "requiredSkills" TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDemo" BOOLEAN NOT NULL DEFAULT true,
    "closingDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JobPosting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobApplication" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "location" TEXT,
    "portfolioUrl" TEXT,
    "experienceYrs" TEXT,
    "coverNote" TEXT NOT NULL,
    "resumeFileId" TEXT,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'RECEIVED',
    "internalNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JobApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inquiry" (
    "id" TEXT NOT NULL,
    "inquiryType" "InquiryType" NOT NULL DEFAULT 'CONTACT',
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "company" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "category" TEXT,
    "projectName" TEXT,
    "businessType" TEXT,
    "serviceRequired" TEXT,
    "estimatedBudget" TEXT,
    "timeline" TEXT,
    "attachmentId" TEXT,
    "status" "InquiryStatus" NOT NULL DEFAULT 'NEW',
    "internalNotes" TEXT,
    "sourcePath" TEXT,
    "ipHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Inquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LegalPolicy" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "lastReviewed" TEXT NOT NULL DEFAULT 'Pending Legal Review',
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LegalPolicy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsletterSubscriber" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "consentAccepted" BOOLEAN NOT NULL DEFAULT true,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "verificationToken" TEXT,
    "unsubscribeToken" TEXT NOT NULL,
    "unsubscribedAt" TIMESTAMP(3),
    "subscribedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NewsletterSubscriber_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "actorEmail" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "details" JSONB,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientProject" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'In Discovery',
    "progressPct" INTEGER NOT NULL DEFAULT 15,
    "summary" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientProject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientDocument" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "fileId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientProjectUpdate" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientProjectUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupportTicket" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'Normal',
    "status" TEXT NOT NULL DEFAULT 'Open',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupportTicket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompanyEligibilityProfile" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "isIncorporated" BOOLEAN NOT NULL DEFAULT false,
    "incorporationDate" TEXT,
    "companyAgeYears" INTEGER,
    "annualTurnoverInr" DECIMAL(15,2),
    "netWorthInr" DECIMAL(15,2),
    "yearsExperience" INTEGER,
    "similarWorksCount" INTEGER,
    "hasGst" BOOLEAN NOT NULL DEFAULT true,
    "hasPan" BOOLEAN NOT NULL DEFAULT false,
    "hasUdyam" BOOLEAN NOT NULL DEFAULT false,
    "hasDpiit" BOOLEAN NOT NULL DEFAULT false,
    "certifications" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "operatingStates" TEXT[] DEFAULT ARRAY['Maharashtra']::TEXT[],
    "profileVerified" BOOLEAN NOT NULL DEFAULT false,
    "verificationNotes" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompanyEligibilityProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TenderBidEvaluation" (
    "id" TEXT NOT NULL,
    "tenderId" TEXT NOT NULL,
    "eligibilityScore" INTEGER NOT NULL,
    "projectFeasibility" INTEGER NOT NULL,
    "technicalReadiness" INTEGER NOT NULL,
    "financialFeasibility" INTEGER NOT NULL,
    "competitionLevel" INTEGER NOT NULL,
    "submissionTimeScore" INTEGER NOT NULL,
    "resourceAvailability" INTEGER NOT NULL,
    "businessOpportunity" INTEGER NOT NULL,
    "weightedScore" INTEGER NOT NULL,
    "recommendation" "BidDecision" NOT NULL,
    "rationale" TEXT NOT NULL,
    "evaluatorEmail" TEXT NOT NULL,
    "managementStatus" TEXT NOT NULL DEFAULT 'Pending Approval',
    "approvedByEmail" TEXT,
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TenderBidEvaluation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TenderChecklistItem" (
    "id" TEXT NOT NULL,
    "tenderId" TEXT NOT NULL,
    "section" "ChecklistSection" NOT NULL,
    "label" TEXT NOT NULL,
    "templateType" TEXT,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "fileId" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TenderChecklistItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VaultDocument" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" "VaultDocCategory" NOT NULL,
    "version" TEXT NOT NULL DEFAULT 'v1.0',
    "status" "VaultDocStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "isConfidential" BOOLEAN NOT NULL DEFAULT true,
    "expiresAt" TIMESTAMP(3),
    "referenceNote" TEXT,
    "accessRoles" TEXT[] DEFAULT ARRAY['SUPER_ADMIN', 'DIRECTOR', 'ADMIN', 'TENDER_MANAGER', 'FINANCE_MANAGER', 'DOCUMENT_MANAGER']::TEXT[],
    "fileId" TEXT NOT NULL,
    "uploadedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VaultDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TenderNotification" (
    "id" TEXT NOT NULL,
    "tenderId" TEXT,
    "type" "NotificationType" NOT NULL DEFAULT 'GENERAL',
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3),
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "emailStatus" TEXT NOT NULL DEFAULT 'PENDING_SMTP',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TenderNotification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProcurementNotice" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "specification" TEXT NOT NULL,
    "budgetRange" TEXT,
    "closingDate" TIMESTAMP(3),
    "status" "ProcurementStatus" NOT NULL DEFAULT 'OPEN',
    "specFileId" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProcurementNotice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VendorInquiry" (
    "id" TEXT NOT NULL,
    "noticeId" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "gstin" TEXT,
    "proposalMsg" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Received',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VendorInquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vendor" (
    "id" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "category" TEXT NOT NULL,
    "gstin" TEXT,
    "city" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Pending Review',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Vendor_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "UploadedFile_storageKey_key" ON "UploadedFile"("storageKey");

-- CreateIndex
CREATE INDEX "UploadedFile_category_idx" ON "UploadedFile"("category");

-- CreateIndex
CREATE UNIQUE INDEX "Service_slug_key" ON "Service"("slug");

-- CreateIndex
CREATE INDEX "Service_isPublished_sortOrder_idx" ON "Service"("isPublished", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "GovernmentTender_slug_key" ON "GovernmentTender"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "GovernmentTender_referenceNumber_key" ON "GovernmentTender"("referenceNumber");

-- CreateIndex
CREATE INDEX "GovernmentTender_status_isPublished_idx" ON "GovernmentTender"("status", "isPublished");

-- CreateIndex
CREATE INDEX "GovernmentTender_pipelineStage_idx" ON "GovernmentTender"("pipelineStage");

-- CreateIndex
CREATE INDEX "GovernmentTender_state_category_idx" ON "GovernmentTender"("state", "category");

-- CreateIndex
CREATE INDEX "GovernmentTender_closingDate_idx" ON "GovernmentTender"("closingDate");

-- CreateIndex
CREATE UNIQUE INDEX "Article_slug_key" ON "Article"("slug");

-- CreateIndex
CREATE INDEX "Article_status_category_idx" ON "Article"("status", "category");

-- CreateIndex
CREATE INDEX "Article_publishedAt_idx" ON "Article"("publishedAt");

-- CreateIndex
CREATE UNIQUE INDEX "JobPosting_slug_key" ON "JobPosting"("slug");

-- CreateIndex
CREATE INDEX "JobPosting_isActive_idx" ON "JobPosting"("isActive");

-- CreateIndex
CREATE INDEX "JobApplication_jobId_status_idx" ON "JobApplication"("jobId", "status");

-- CreateIndex
CREATE INDEX "Inquiry_status_inquiryType_idx" ON "Inquiry"("status", "inquiryType");

-- CreateIndex
CREATE INDEX "Inquiry_createdAt_idx" ON "Inquiry"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "LegalPolicy_slug_key" ON "LegalPolicy"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "NewsletterSubscriber_email_key" ON "NewsletterSubscriber"("email");

-- CreateIndex
CREATE UNIQUE INDEX "NewsletterSubscriber_verificationToken_key" ON "NewsletterSubscriber"("verificationToken");

-- CreateIndex
CREATE UNIQUE INDEX "NewsletterSubscriber_unsubscribeToken_key" ON "NewsletterSubscriber"("unsubscribeToken");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_entityType_idx" ON "AuditLog"("entityType");

-- CreateIndex
CREATE UNIQUE INDEX "ClientProject_code_key" ON "ClientProject"("code");

-- CreateIndex
CREATE INDEX "TenderBidEvaluation_tenderId_idx" ON "TenderBidEvaluation"("tenderId");

-- CreateIndex
CREATE INDEX "TenderChecklistItem_tenderId_section_idx" ON "TenderChecklistItem"("tenderId", "section");

-- CreateIndex
CREATE INDEX "VaultDocument_category_status_idx" ON "VaultDocument"("category", "status");

-- CreateIndex
CREATE INDEX "VaultDocument_expiresAt_idx" ON "VaultDocument"("expiresAt");

-- CreateIndex
CREATE INDEX "TenderNotification_isRead_dueDate_idx" ON "TenderNotification"("isRead", "dueDate");

-- CreateIndex
CREATE UNIQUE INDEX "ProcurementNotice_slug_key" ON "ProcurementNotice"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "ProcurementNotice_referenceCode_key" ON "ProcurementNotice"("referenceCode");

-- CreateIndex
CREATE INDEX "ProcurementNotice_status_isPublished_idx" ON "ProcurementNotice"("status", "isPublished");

-- CreateIndex
CREATE INDEX "VendorInquiry_noticeId_idx" ON "VendorInquiry"("noticeId");

-- CreateIndex
CREATE UNIQUE INDEX "Vendor_email_key" ON "Vendor"("email");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompanyProfileAsset" ADD CONSTRAINT "CompanyProfileAsset_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "UploadedFile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenderDocument" ADD CONSTRAINT "TenderDocument_tenderId_fkey" FOREIGN KEY ("tenderId") REFERENCES "GovernmentTender"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenderDocument" ADD CONSTRAINT "TenderDocument_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "UploadedFile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenderUpdate" ADD CONSTRAINT "TenderUpdate_tenderId_fkey" FOREIGN KEY ("tenderId") REFERENCES "GovernmentTender"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Article" ADD CONSTRAINT "Article_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobApplication" ADD CONSTRAINT "JobApplication_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "JobPosting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobApplication" ADD CONSTRAINT "JobApplication_resumeFileId_fkey" FOREIGN KEY ("resumeFileId") REFERENCES "UploadedFile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_attachmentId_fkey" FOREIGN KEY ("attachmentId") REFERENCES "UploadedFile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientProject" ADD CONSTRAINT "ClientProject_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientDocument" ADD CONSTRAINT "ClientDocument_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "ClientProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientDocument" ADD CONSTRAINT "ClientDocument_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "UploadedFile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientProjectUpdate" ADD CONSTRAINT "ClientProjectUpdate_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "ClientProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportTicket" ADD CONSTRAINT "SupportTicket_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenderBidEvaluation" ADD CONSTRAINT "TenderBidEvaluation_tenderId_fkey" FOREIGN KEY ("tenderId") REFERENCES "GovernmentTender"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenderChecklistItem" ADD CONSTRAINT "TenderChecklistItem_tenderId_fkey" FOREIGN KEY ("tenderId") REFERENCES "GovernmentTender"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenderChecklistItem" ADD CONSTRAINT "TenderChecklistItem_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "UploadedFile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VaultDocument" ADD CONSTRAINT "VaultDocument_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "UploadedFile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenderNotification" ADD CONSTRAINT "TenderNotification_tenderId_fkey" FOREIGN KEY ("tenderId") REFERENCES "GovernmentTender"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProcurementNotice" ADD CONSTRAINT "ProcurementNotice_specFileId_fkey" FOREIGN KEY ("specFileId") REFERENCES "UploadedFile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendorInquiry" ADD CONSTRAINT "VendorInquiry_noticeId_fkey" FOREIGN KEY ("noticeId") REFERENCES "ProcurementNotice"("id") ON DELETE CASCADE ON UPDATE CASCADE;
