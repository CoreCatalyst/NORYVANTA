"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, Settings2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CookiePrefs {
  necessary: true;
  analytics: boolean;
  functional: boolean;
  updatedAt: string;
}

const STORAGE_KEY = "noryvanta_cookie_prefs_v1";

export function CookieConsentBanner({ gaMeasurementId }: { gaMeasurementId?: string }) {
  const [visible, setVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [functional, setFunctional] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (!saved) {
          setVisible(true);
        } else {
          const parsed = JSON.parse(saved) as CookiePrefs;
          setAnalytics(Boolean(parsed.analytics));
          setFunctional(Boolean(parsed.functional));
        }
      } catch {
        setVisible(true);
      }
    }, 0);

    const openHandler = () => {
      setModalOpen(true);
      setVisible(false);
    };
    window.addEventListener("noryvanta:open-cookie-prefs", openHandler);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("noryvanta:open-cookie-prefs", openHandler);
    };
  }, []);

  useEffect(() => {
    if (!analytics || !gaMeasurementId || !/^G-[A-Z0-9]+$/i.test(gaMeasurementId)) return;
    if (document.getElementById("noryvanta-ga-script")) return;
    const script = document.createElement("script");
    script.id = "noryvanta-ga-script";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`;
    document.head.appendChild(script);

    const inline = document.createElement("script");
    inline.id = "noryvanta-ga-init";
    inline.text = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaMeasurementId}',{anonymize_ip:true});`;
    document.head.appendChild(inline);
  }, [analytics, gaMeasurementId]);

  function save(prefs: Omit<CookiePrefs, "necessary" | "updatedAt">) {
    const payload: CookiePrefs = {
      necessary: true,
      analytics: prefs.analytics,
      functional: prefs.functional,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
    setAnalytics(payload.analytics);
    setFunctional(payload.functional);
    setVisible(false);
    setModalOpen(false);
  }

  return (
    <>
      {visible && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl rounded-2xl border border-[#E5EAF0] bg-white p-5 shadow-[0_18px_48px_-12px_rgba(18,54,83,0.22)]"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1597A8]/10 text-[#0E7886]">
                <Cookie className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="text-sm leading-relaxed text-[#172D42]">
                <p className="font-semibold text-[#123653]">Your Privacy & Cookie Choices</p>
                <p className="text-xs text-[#52606F] mt-0.5">
                  We use strictly necessary cookies for session security. Optional analytics cookies load only with your consent. Read our{" "}
                  <Link href="/policies/cookie-policy" className="text-[#0E7886] underline underline-offset-2">
                    Cookie Policy
                  </Link>
                  .
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setModalOpen(true);
                  setVisible(false);
                }}
              >
                <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                Manage
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => save({ analytics: false, functional: false })}
              >
                Essential Only
              </Button>
              <Button
                size="sm"
                onClick={() => save({ analytics: true, functional: true })}
              >
                Accept All
              </Button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cookie preference center"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#123653]/35 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#123653]">Cookie Preferences</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close cookie preferences"
                className="rounded-lg p-1.5 text-[#52606F] hover:bg-[#F5F8FA] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#123653]">Strictly Necessary</p>
                  <p className="text-xs text-[#52606F]">Authentication, CSRF safety, and consent state. Always active.</p>
                </div>
                <span className="text-xs font-semibold text-[#0E7886]">Required</span>
              </div>

              <label className="rounded-xl border border-[#E5EAF0] p-4 flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-[#123653]">Functional Preferences</p>
                  <p className="text-xs text-[#52606F]">Remembers non-sensitive UI filter and layout settings.</p>
                </div>
                <input
                  type="checkbox"
                  checked={functional}
                  onChange={(e) => setFunctional(e.target.checked)}
                  className="h-4 w-4 accent-[#123653]"
                />
              </label>

              <label className="rounded-xl border border-[#E5EAF0] p-4 flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-[#123653]">Analytics</p>
                  <p className="text-xs text-[#52606F]">Aggregate usage analytics when configured by the administrator.</p>
                </div>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="h-4 w-4 accent-[#123653]"
                />
              </label>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => save({ analytics: false, functional: false })}
              >
                Reject Optional
              </Button>
              <Button
                size="sm"
                onClick={() => save({ analytics, functional })}
              >
                Save Preferences
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function CookiePreferencesTrigger() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("noryvanta:open-cookie-prefs"))}
      className="text-xs text-[#52606F] hover:text-[#123653] transition-colors cursor-pointer"
    >
      Cookie Preferences
    </button>
  );
}
