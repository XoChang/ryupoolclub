interface SealMarkProps {
  size?: number;
  className?: string;
}

/** Sello estilo hanko (inkan japonés): marca de la casa, "龍" (dragón) — referencia visual a "Ryu". */
export function SealMark({ size = 44, className = '' }: SealMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 rounded-[3px] border-[1.5px] border-accent text-accent select-none ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.52, lineHeight: 1 }}
    >
      <span className="font-display" style={{ transform: 'translateY(1px)' }}>
        龍
      </span>
    </span>
  );
}
