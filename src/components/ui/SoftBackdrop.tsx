export default function SoftBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="absolute top-16 left-1/2 h-[28rem] w-[58rem] -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-700/30 via-violet-700/20 to-transparent blur-3xl" />
      <div className="absolute right-8 bottom-10 h-60 w-96 rounded-full bg-gradient-to-bl from-cyan-600/25 to-transparent blur-3xl" />
    </div>
  );
}
