import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import {
  DEFAULT_ARTICLES,
  DEFAULT_DEMO_TENDERS,
  DEFAULT_JOBS,
  DEFAULT_POLICIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from "../src/lib/default-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding NORYVANTA (Noryvanta Global Private Limited) database...");

  // 1. Site Settings (preserve verified admin edits if already present)
  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: DEFAULT_SITE_SETTINGS,
  });

  // 2. Admin & Demo Client accounts
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@noryvanta.example";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe!Noryvanta2026";
  const adminHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Noryvanta Administrator",
      passwordHash: adminHash,
      role: UserRole.SUPER_ADMIN,
      companyName: "Noryvanta Global Private Limited",
      isActive: true,
    },
  });

  const clientEmail = process.env.SEED_CLIENT_EMAIL || "client@demo.noryvanta.example";
  const clientPassword = process.env.SEED_CLIENT_PASSWORD || "ChangeMe!Client2026";
  const clientHash = await bcrypt.hash(clientPassword, 12);

  const demoClient = await prisma.user.upsert({
    where: { email: clientEmail },
    update: {},
    create: {
      email: clientEmail,
      name: "Demo Client Account",
      passwordHash: clientHash,
      role: UserRole.CLIENT,
      companyName: "Demo Client Organization",
      isActive: true,
    },
  });

  // 3. Core Services
  for (const service of DEFAULT_SERVICES) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: service,
    });
  }

  // 4. Clearly labeled DEMO Tenders (never marked as verified)
  for (const tender of DEFAULT_DEMO_TENDERS) {
    await prisma.governmentTender.upsert({
      where: { slug: tender.slug },
      update: {},
      create: {
        ...tender,
        publishedDate: new Date(tender.publishedDate),
        closingDate: new Date(tender.closingDate),
      },
    });
  }

  // 5. Insights / Knowledge Centre articles
  for (const article of DEFAULT_ARTICLES) {
    await prisma.article.upsert({
      where: { slug: article.slug },
      update: {},
      create: {
        ...article,
        publishedAt: new Date(article.publishedAt),
      },
    });
  }

  // 6. Demo Career Openings
  for (const job of DEFAULT_JOBS) {
    await prisma.jobPosting.upsert({
      where: { slug: job.slug },
      update: {},
      create: job,
    });
  }

  // 7. Legal Policy Templates (marked Pending Legal Review)
  for (const policy of DEFAULT_POLICIES) {
    await prisma.legalPolicy.upsert({
      where: { slug: policy.slug },
      update: {},
      create: {
        ...policy,
        lastReviewed: "Pending Legal Review",
        isPublished: true,
      },
    });
  }

  // 8. Future-ready Client Portal sample project
  await prisma.clientProject.upsert({
    where: { code: "DEMO-PRJ-101" },
    update: {},
    create: {
      clientId: demoClient.id,
      code: "DEMO-PRJ-101",
      title: "Sample Portal & Analytics Implementation (DEMO)",
      status: "In Development",
      progressPct: 45,
      summary:
        "Demonstration project workspace illustrating how clients will track milestones, updates, and shared documents once onboarded.",
      updates: {
        create: [
          {
            title: "Architecture Sign-off (Demo Entry)",
            message:
              "Sample milestone update showing chronological communication history inside the future-ready Client Portal.",
          },
        ],
      },
    },
  });

  // 9. Audit Log seed entry
  const existingLog = await prisma.auditLog.findFirst({
    where: { action: "SEED_INITIALIZED" },
  });
  if (!existingLog) {
    await prisma.auditLog.create({
      data: {
        actorEmail: "system@seed",
        action: "SEED_INITIALIZED",
        entityType: "System",
        details: {
          note: "Initial schema seed completed with clearly marked DEMO records.",
          runId: crypto.randomUUID(),
        },
      },
    });
  }

  console.log("Seed complete.");
  console.log(`Admin login email: ${adminEmail}`);
  console.log(`Demo client email: ${clientEmail}`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
