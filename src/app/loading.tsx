export default function Loading() {
  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 py-16 space-y-6 animate-pulse">
      <div className="h-6 w-40 rounded-full bg-[#E5EAF0]" />
      <div className="h-12 w-2/3 rounded-xl bg-[#E5EAF0]" />
      <div className="h-5 w-1/2 rounded-lg bg-[#F5F8FA]" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-52 rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA]" />
        ))}
      </div>
    </div>
  );
}
