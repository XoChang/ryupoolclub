interface SectionDividerProps {
  className?: string;
}

/** Línea fina dorada con acento central — motivo geométrico simple, sin exceso decorativo. */
export function SectionDivider({ className = '' }: SectionDividerProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 origin-left animate-draw-line bg-gradient-to-r from-transparent to-gold-dim" />
      <span className="h-1 w-1 rotate-45 bg-gold" />
      <span className="h-px flex-1 origin-right animate-draw-line bg-gradient-to-l from-transparent to-gold-dim" />
    </div>
  );
}
