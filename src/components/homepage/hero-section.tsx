"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Layers, Cpu } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  const reduced = useReducedMotion();

  const wrap = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section className="relative overflow-hidden bg-white border-b border-[#E5EAF0]">
      {/* Subtle architectural grid faded at edges */}
      <div
        className="pointer-events-none absolute inset-0 bg-architectural-grid opacity-50 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,#000_25%,transparent_100%)]"
        aria-hidden="true"
      />
      {/* Soft top-right ambient tint */}
      <div
        className="pointer-events-none absolute -top-24 right-[-120px] h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(54,183,213,0.12)_0%,transparent_70%)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1360px] px-4 sm:px-6 pt-12 pb-16 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left column: headline, copy, CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              {...wrap(0)}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#E5EAF0] bg-[#F5F8FA] px-3.5 py-1.5"
            >
              <Image
                src="/assets/noryvanta-logo-symbol.webp"
                alt=""
                width={20}
                height={18}
                className="h-[18px] w-auto object-contain"
                aria-hidden="true"
              />
              <span className="text-xs font-semibold tracking-wide text-[#123653]">
                NORYVANTA
              </span>
              <span className="h-1 w-1 rounded-full bg-[#1597A8]" aria-hidden="true" />
              <span className="text-xs font-medium text-[#0E7886]">
                Global Technology Solutions
              </span>
            </motion.div>

            <motion.h1
              {...wrap(0.06)}
              className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#123653]"
            >
              Building Intelligent Digital Solutions for a Smarter Tomorrow.
            </motion.h1>

            <motion.p
              {...wrap(0.12)}
              className="text-base sm:text-lg leading-relaxed text-[#52606F] max-w-xl"
            >
              NORYVANTA is the technology brand of Noryvanta Global Private Limited, delivering
              innovative software, AI, SaaS, web and mobile application development, and data
              analytics solutions.
            </motion.p>

            <motion.div {...wrap(0.18)} className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg">
                <Link href="/solutions">
                  Explore Our Solutions
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/quote">Start Your Project</Link>
              </Button>
            </motion.div>

            {/* Engineering capability pills (no fabricated metrics/clients) */}
            <motion.div
              {...wrap(0.24)}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-[#E5EAF0]"
            >
              {[
                { icon: Cpu, label: "AI & Automation" },
                { icon: Layers, label: "SaaS Platforms" },
                { icon: ShieldCheck, label: "Secure by Design" },
                { icon: Sparkles, label: "Cloud-Native" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1597A8]/10 text-[#0E7886]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-[#172D42]">{item.label}</span>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Right column: Bespoke pure-white 3D architectural glass visual */}
          <motion.div
            {...(reduced
              ? {}
              : {
                  initial: { opacity: 0, scale: 0.97 },
                  animate: { opacity: 1, scale: 1 },
                  transition: { duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] as const },
                })}
            className="lg:col-span-6 relative"
          >
            <div className="relative mx-auto max-w-[620px]">
              <Image
                src="/images/hero-platform.webp"
                alt="Abstract layered architectural glass nodes symbolizing enterprise IT systems, cloud infrastructure, and intelligent software engineering"
                width={1152}
                height={864}
                priority
                className="w-full h-auto object-contain rounded-2xl"
              />
              {/* Subtle floating brand identity anchor card */}
              <div className="hidden sm:flex items-center gap-3 rounded-2xl border border-[#E5EAF0] bg-white/95 backdrop-blur-sm px-4 py-3 shadow-[0_12px_30px_-14px_rgba(18,54,83,0.18)] absolute bottom-3 left-3">
                <Image
                  src="/assets/noryvanta-logo-symbol.webp"
                  alt=""
                  width={34}
                  height={30}
                  className="h-7 w-auto object-contain"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold text-[#123653]">Innovating Today.</p>
                  <p className="text-[11px] font-medium text-[#0E7886]">Empowering Tomorrow.</p>
                </div>
              </div>

              <div className="hidden sm:block rounded-2xl border border-[#E5EAF0] bg-white/95 backdrop-blur-sm px-4 py-2.5 shadow-[0_12px_30px_-14px_rgba(18,54,83,0.18)] absolute top-4 right-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#52606F]">
                  Architecture Focus
                </p>
                <p className="text-xs font-bold text-[#123653] mt-0.5">
                  Modular · API-First · Scalable
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
