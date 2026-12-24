export default function SoftBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="absolute -top-24 left-1/2 h-[22rem] w-[50rem] -translate-x-1/2 rounded-full bg-gradient-to-tr from-[#1B6B44]/[0.05] via-amber-500/[0.03] to-transparent blur-3xl" />
    </div>
  );
}
