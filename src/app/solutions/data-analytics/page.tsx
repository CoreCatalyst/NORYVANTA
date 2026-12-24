import type { Metadata } from "next";
import {
  Activity,
  BarChart3,
  Brain,
  Database,
  FileSpreadsheet,
  LineChart,
  PieChart,
  Workflow,
} from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { AnalyticsDemoDashboard } from "@/components/solutions/analytics-demo-dashboard";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Data Analytics & Business Intelligence",
  description:
    "Interactive BI dashboards, data visualization, predictive analytics, reporting automation, and data integration solutions.",
};

const CAPABILITIES = [
  { icon: BarChart3, title: "Business Intelligence", desc: "Centralized KPI layers aligned across finance, operations, and leadership." },
  { icon: PieChart, title: "Interactive Dashboards", desc: "Responsive filtering, drill-downs, and crisp visual hierarchy." },
  { icon: LineChart, title: "Data Visualization", desc: "Accessible, unambiguous charts built with modern web charting libraries." },
  { icon: Brain, title: "Predictive Analytics", desc: "Forecasting models and anomaly detection grounded in historical trends." },
  { icon: FileSpreadsheet, title: "Reporting Automation", desc: "Scheduled executive summaries eliminating repetitive manual spreadsheets." },
  { icon: Database, title: "Data Integration", desc: "Reliable ETL/ELT pipelines unifying ERPs, CRMs, databases, and APIs." },
  { icon: Activity, title: "Performance Monitoring", desc: "Real-time operational health checks and threshold alerting." },
  { icon: Workflow, title: "AI-Powered Analytics", desc: "Natural-language insight summaries with human-verifiable query backing." },
];

export default function DataAnalyticsPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs
            items={[
              { label: "Solutions", href: "/solutions" },
              { label: "Data Analytics & Business Intelligence" },
            ]}
          />
          <div className="max-w-3xl space-y-3">
            <Badge variant="teal">AI & Data Practice</Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653]">
              Data Analytics & Business Intelligence
            </h1>
            <p className="text-base sm:text-lg text-[#52606F]">
              Transform disconnected operational records into trustworthy dashboards, automated
              reports, and forward-looking insights.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 space-y-16">
          <AnalyticsDemoDashboard />

          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123653] mb-6">
              Analytics & BI Capabilities
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CAPABILITIES.map((c) => {
                const Icon = c.icon;
                return (
                  <div key={c.title} className="rounded-2xl border border-[#E5EAF0] bg-white p-5">
                    <Icon className="h-5 w-5 text-[#1597A8] mb-3" aria-hidden="true" />
                    <h3 className="text-base font-bold text-[#123653]">{c.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#52606F]">{c.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E5EAF0] bg-[#F5F8FA] p-6 sm:p-10">
            <h2 className="text-2xl font-extrabold text-[#123653] mb-2">
              Plan Your Analytics & BI Platform
            </h2>
            <p className="text-sm text-[#52606F] mb-6 max-w-2xl">
              Tell us about your data sources, reporting cadence, and dashboard goals.
            </p>
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 sm:p-8">
              <InquiryForm
                defaultType="DATA_ANALYTICS"
                showProjectFields
                defaultService="Data Analytics & Business Intelligence"
                defaultSubject="Data Analytics & BI Inquiry"
                sourcePath="/solutions/data-analytics"
                submitLabel="Request BI Consultation"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
