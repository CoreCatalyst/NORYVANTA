import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-28 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F8FA] border border-[#E5EAF0] text-[#1597A8]">
        <SearchX className="h-7 w-7" aria-hidden="true" />
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0E7886]">Error 404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#123653]">Page not found</h1>
      <p className="mt-3 text-sm leading-relaxed text-[#52606F]">
        The page you requested may have moved, been archived, or does not exist.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return Home
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/contact">Contact Us</Link>
        </Button>
      </div>
    </div>
  );
}
