"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Calendar,
  ExternalLink,
  MapPin,
  Search,
  ShieldAlert,
  ShieldCheck,
  Tag,
} from "lucide-react";
import type { TenderDTO } from "@/lib/data";
import { OFFICIAL_GOVERNMENT_PORTALS } from "@/lib/default-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate, humanizeEnum, safeExternalUrl } from "@/lib/utils";

function statusVariant(status: TenderDTO["status"]) {
  if (status === "OPEN") return "success";
  if (status === "CLOSING_SOON") return "warning";
  if (status === "CLOSED") return "neutral";
  return "neutral";
}

export function TenderExplorer({
  tenders,
  compact = false,
  showPortalDirectory = true,
}: {
  tenders: TenderDTO[];
  compact?: boolean;
  showPortalDirectory?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [closingBefore, setClosingBefore] = useState("");

  const states = useMemo(
    () => Array.from(new Set(tenders.map((t) => t.state))).sort(),
    [tenders]
  );
  const departments = useMemo(
    () => Array.from(new Set(tenders.map((t) => t.department))).sort(),
    [tenders]
  );
  const categories = useMemo(
    () => Array.from(new Set(tenders.map((t) => t.category))).sort(),
    [tenders]
  );

  const filtered = useMemo(() => {
    return tenders.filter((t) => {
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${t.title} ${t.department} ${t.referenceNumber} ${t.state} ${t.location} ${t.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (stateFilter !== "all" && t.state !== stateFilter) return false;
      if (departmentFilter !== "all" && t.department !== departmentFilter) return false;
      if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (closingBefore) {
        const d = new Date(closingBefore);
        if (!Number.isNaN(d.getTime()) && new Date(t.closingDate) > d) return false;
      }
      return true;
    });
  }, [tenders, query, stateFilter, departmentFilter, categoryFilter, statusFilter, closingBefore]);

  const displayed = compact ? filtered.slice(0, 4) : filtered;
  const hasFilters =
    query !== "" ||
    stateFilter !== "all" ||
    departmentFilter !== "all" ||
    categoryFilter !== "all" ||
    statusFilter !== "all" ||
    closingBefore !== "";

  return (
    <div className="space-y-6">
      {/* Honest Verification Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <div>
          <span className="font-bold">Official Verification Notice: </span>
          Noryvanta Global Private Limited (operating as <strong>NORYVANTA</strong>) is a private IT solutions company—not an official government
          procurement portal. Entries tagged <span className="font-bold">DEMO / SAMPLE</span> are
          placeholder records for portal preview only and must be replaced with administrator-verified
          tenders linked directly to official government sources.
        </div>
      </div>

      {/* Filters bar */}
      <div className="rounded-2xl border border-[#E5EAF0] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(18,54,83,0.03)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7785]"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, ref no., location..."
              aria-label="Search tenders"
              className="pl-9 h-10"
            />
          </div>

          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            aria-label="Filter by state"
            className="h-10 rounded-xl border border-[#E5EAF0] bg-white px-3 text-xs font-medium text-[#172D42]"
          >
            <option value="all">All States</option>
            {states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            aria-label="Filter by department"
            className="h-10 rounded-xl border border-[#E5EAF0] bg-white px-3 text-xs font-medium text-[#172D42]"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by tender category"
            className="h-10 rounded-xl border border-[#E5EAF0] bg-white px-3 text-xs font-medium text-[#172D42]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-10 rounded-xl border border-[#E5EAF0] bg-white px-3 text-xs font-medium text-[#172D42]"
          >
            <option value="all">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="CLOSING_SOON">Closing Soon</option>
            <option value="CLOSED">Closed</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E5EAF0]/80">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#52606F]">
            <label htmlFor="tender-closing-date" className="font-semibold">
              Closing on or before:
            </label>
            <input
              id="tender-closing-date"
              type="date"
              value={closingBefore}
              onChange={(e) => setClosingBefore(e.target.value)}
              className="h-8 rounded-lg border border-[#E5EAF0] bg-white px-2.5 text-xs text-[#172D42]"
            />
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="font-medium text-[#52606F]">
              Showing {displayed.length} of {filtered.length} matching records
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStateFilter("all");
                  setDepartmentFilter("all");
                  setCategoryFilter("all");
                  setStatusFilter("all");
                  setClosingBefore("");
                }}
                className="font-semibold text-[#0E7886] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tender Cards */}
      {displayed.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F5F8FA] p-12 text-center">
          <p className="text-base font-bold text-[#123653]">No matching tender opportunities</p>
          <p className="text-sm text-[#52606F] mt-1">
            Adjust your filter criteria or check official government portals listed below.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {displayed.map((tender) => {
            const safeOfficial = safeExternalUrl(tender.officialUrl);
            return (
              <article
                key={tender.id}
                className="flex flex-col rounded-[14px] border border-[#E5EAF0] bg-white p-6 shadow-[0_1px_2px_rgba(18,54,83,0.04)] transition-all duration-200 hover:border-[#1597A8]/40 hover:shadow-[0_12px_28px_-14px_rgba(18,54,83,0.14)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusVariant(tender.status)}>
                      {humanizeEnum(tender.status)}
                    </Badge>
                    {tender.isVerified ? (
                      <Badge variant="teal">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        Admin Verified
                      </Badge>
                    ) : (
                      <Badge variant="warning">
                        {tender.isDemo ? "DEMO / SAMPLE" : "Pending Verification"}
                      </Badge>
                    )}
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#52606F]">
                    Ref: {tender.referenceNumber}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-[#123653] leading-snug">
                  <Link href={`/tenders/${tender.slug}`} className="hover:text-[#0E7886] transition-colors">
                    {tender.title}
                  </Link>
                </h3>

                <p className="mt-2 text-xs font-medium text-[#52606F] flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-[#1597A8]" aria-hidden="true" />
                  <span>{tender.department}</span>
                </p>

                <p className="mt-3 text-sm leading-relaxed text-[#52606F] flex-1">
                  {tender.summary}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl bg-[#F5F8FA] p-3.5 text-xs">
                  <div className="flex items-center gap-1.5 text-[#172D42]">
                    <MapPin className="h-3.5 w-3.5 text-[#0E7886] shrink-0" aria-hidden="true" />
                    <span className="truncate">{tender.location} ({tender.state})</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#172D42]">
                    <Tag className="h-3.5 w-3.5 text-[#0E7886] shrink-0" aria-hidden="true" />
                    <span className="truncate">{tender.category}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#52606F]">
                    <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Published: {formatDate(tender.publishedDate)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-semibold text-[#123653]">
                    <Calendar className="h-3.5 w-3.5 text-[#0E7886] shrink-0" aria-hidden="true" />
                    <span>Closes: {formatDate(tender.closingDate)}</span>
                  </div>
                  {tender.estimatedValue && (
                    <div className="col-span-2 pt-1.5 border-t border-[#E5EAF0] text-[#52606F]">
                      <span className="font-semibold text-[#172D42]">Estimated Value:</span>{" "}
                      {tender.estimatedValue}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <Button asChild size="sm">
                    <Link href={`/tenders/${tender.slug}`}>
                      View Details
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                  {safeOfficial && (
                    <Button asChild variant="outline" size="sm">
                      <a href={safeOfficial} target="_blank" rel="noopener noreferrer">
                        Official Source
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Official Government Tender Portals Directory */}
      {showPortalDirectory && (
        <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-[#123653]">
                Official Government Tender Portals
              </h3>
              <p className="text-xs text-[#52606F] mt-0.5">
                Always verify notices, corrigenda, and submissions directly on official portals.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {OFFICIAL_GOVERNMENT_PORTALS.map((portal) => (
              <a
                key={portal.url}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-3 rounded-xl border border-[#E5EAF0] bg-white p-3.5 transition-colors hover:border-[#1597A8]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#123653] group-hover:text-[#0E7886] truncate">
                    {portal.name}
                  </p>
                  <p className="text-[11px] text-[#52606F] mt-0.5 line-clamp-1">{portal.scope}</p>
                </div>
                <ExternalLink
                  className="h-3.5 w-3.5 shrink-0 text-[#52606F] group-hover:text-[#0E7886] mt-0.5"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
