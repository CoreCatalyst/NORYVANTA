"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, ArrowUpRight, FileText, Shield, UserRound } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAIN_NAV = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Solutions", href: "/solutions" },
  { label: "Government Tenders", href: "/tenders" },
  { label: "Insights", href: "/insights" },
  { label: "Careers", href: "/careers" },
  { label: "Contact Us", href: "/contact" },
];

const UTILITY_NAV = [
  { label: "Company Profile", href: "/company-profile", icon: FileText },
  { label: "Terms & Policies", href: "/policies", icon: Shield },
  { label: "Client Login", href: "/client-portal/login", icon: UserRound },
];

export function Navbar({ tagline }: { tagline?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-shadow duration-200",
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-[0_1px_0_#E5EAF0,0_8px_20px_-16px_rgba(18,54,83,0.16)]"
          : "bg-white border-b border-[#E5EAF0]"
      )}
    >
      {/* Subtle corporate utility bar */}
      <div className="hidden lg:block border-b border-[#E5EAF0]/80 bg-[#F5F8FA]">
        <div className="mx-auto flex h-9 max-w-[1360px] items-center justify-between px-6">
          <p className="text-[11px] font-medium tracking-wide text-[#52606F]">
            {tagline || "Innovating Today. Empowering Tomorrow."}
          </p>
          <div className="flex items-center gap-5">
            {UTILITY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap",
                    isActive(item.href)
                      ? "text-[#0E7886]"
                      : "text-[#52606F] hover:text-[#123653]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main sticky navigation row */}
      <div className="mx-auto flex h-[74px] max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center rounded-lg py-1 focus-visible:outline-2"
          aria-label="Noryvanta Global Solutions Home"
        >
          <BrandLogo variant="full" size="md" priority className="hidden sm:inline-flex" />
          <BrandLogo variant="full" size="sm" priority className="inline-flex sm:hidden" />
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-1">
          {MAIN_NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-2.5 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors",
                  active
                    ? "bg-[#123653]/6 text-[#123653]"
                    : "text-[#52606F] hover:bg-[#F5F8FA] hover:text-[#123653]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Button asChild size="sm" className="hidden sm:inline-flex h-10 px-4 text-[13px]">
            <Link href="/quote">
              <span>Get a Quote</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5EAF0] bg-white text-[#123653] transition-colors hover:bg-[#F5F8FA] xl:hidden cursor-pointer"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {open && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#E5EAF0] bg-white xl:hidden shadow-lg"
        >
          <nav aria-label="Mobile navigation" className="mx-auto max-w-[1360px] px-4 py-4 space-y-1">
            {MAIN_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                  isActive(item.href)
                    ? "bg-[#123653]/6 text-[#123653]"
                    : "text-[#172D42] hover:bg-[#F5F8FA]"
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="my-3 h-px bg-[#E5EAF0]" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {UTILITY_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] px-3.5 py-2.5 text-xs font-semibold text-[#123653]"
                  >
                    <Icon className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <div className="pt-3">
              <Button asChild className="w-full">
                <Link href="/quote" onClick={() => setOpen(false)}>
                  Get a Quote
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
