/**
 * Live-type brand lockup — script "baa" over letter-spaced "atelier",
 * echoing the signature logo without shipping a raster for it.
 */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`flex flex-col leading-none ${className}`}>
      <span
        className="text-3xl sm:text-[2rem]"
        style={{ fontFamily: "var(--font-script)" }}
      >
        baa
      </span>
      <span className="mt-0.5 text-[0.6rem] font-medium uppercase tracking-[0.5em] opacity-90">
        atelier
      </span>
    </span>
  );
}
