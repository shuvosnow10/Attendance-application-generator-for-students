export function LiquidBackground() {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#F4F6FB] transition-colors duration-300 dark:bg-[#0B0F1A]"
    >
      {/* Blob 1: Soft Indigo */}
      <div
        className="animate-blob-1 absolute -left-[12%] -top-[14%] h-[36rem] w-[36rem] rounded-full bg-[#A5B4FC]/45 blur-[90px] dark:bg-indigo-600/20"
      />
      {/* Blob 2: Soft Mint */}
      <div
        className="animate-blob-2 absolute -right-[10%] top-[12%] h-[34rem] w-[34rem] rounded-full bg-[#99F6E4]/45 blur-[95px] dark:bg-teal-600/16"
      />
      {/* Blob 3: Soft Peach / Violet in dark */}
      <div
        className="animate-blob-3 absolute -bottom-[16%] left-[18%] h-[32rem] w-[32rem] rounded-full bg-[#FDBA9B]/40 blur-[95px] dark:bg-violet-700/18"
      />
      {/* Blob 4: Ambient subtle indigo-mint accent */}
      <div
        className="animate-blob-4 absolute bottom-[10%] right-[14%] h-[24rem] w-[24rem] rounded-full bg-[#A5B4FC]/30 blur-[85px] dark:bg-indigo-500/14"
      />
    </div>
  );
}
