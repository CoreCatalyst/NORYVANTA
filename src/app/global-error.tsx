"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#172D42] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md text-center space-y-4 rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-8">
          <h1 className="text-2xl font-bold text-[#123653]">Service Temporarily Unavailable</h1>
          <p className="text-sm text-[#52606F]">
            We encountered a critical application error. Please retry shortly.
          </p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#123653] px-5 text-sm font-semibold text-white cursor-pointer"
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
