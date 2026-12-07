export default function PresentationStandby() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#1C424A] text-[#F5F5F0]">
      <div className="pointer-events-none absolute -inset-1/4 animate-[pulse_7s_ease-in-out_infinite] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(25,230,206,0.12),transparent_65%)]" />
      <div className="relative text-center">
        <div className="animate-[pulse_7s_ease-in-out_infinite] font-display text-8xl font-extrabold tracking-[-0.04em] sm:text-[7rem]">
          Ilh<span className="text-[#FFB200]">Ativa</span>
        </div>
        <p className="mt-8 text-sm font-bold uppercase tracking-[0.3em] text-white">
          Modo respiro
        </p>
      </div>
      <div className="absolute bottom-16 flex items-center gap-3" aria-hidden="true">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#F5F5F0]/60"
            style={{ animationDelay: `${dot * 350}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
