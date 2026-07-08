interface WhatsAppButtonProps {
  mensaje?: string;
  variant?: 'floating' | 'inline';
  className?: string;
}

const NUMERO = import.meta.env.VITE_WHATSAPP_NUMERO;

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
      <path d="M12.05 0C5.495 0 .2 5.295.2 11.85c0 2.09.545 4.13 1.581 5.93L.083 24l6.37-1.67a11.79 11.79 0 0 0 5.597 1.425h.005c6.554 0 11.85-5.296 11.85-11.85C23.905 5.35 18.61.05 12.05 0Zm6.937 18.738a9.822 9.822 0 0 1-6.937 2.87h-.004a9.83 9.83 0 0 1-5.01-1.373l-.36-.213-3.78.99 1.01-3.686-.235-.379a9.81 9.81 0 0 1-1.502-5.24c0-5.435 4.42-9.855 9.86-9.855 2.634 0 5.11 1.028 6.972 2.892a9.798 9.798 0 0 1 2.885 6.973c0 5.435-4.42 9.855-9.86 9.855Z" />
    </svg>
  );
}

export function WhatsAppButton({ mensaje = 'Hola, quiero reservar una mesa', variant = 'inline', className = '' }: WhatsAppButtonProps) {
  if (!NUMERO) return null;
  const href = `https://wa.me/${NUMERO}?text=${encodeURIComponent(mensaje)}`;

  if (variant === 'floating') {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Reservar por WhatsApp"
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-black shadow-lg shadow-black/40 transition-transform hover:scale-105"
      >
        <WhatsAppIcon />
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 border border-[#25D366]/60 text-[#25D366] px-5 py-3 text-sm tracking-wideish uppercase hover:bg-[#25D366]/10 transition-colors ${className}`}
    >
      <WhatsAppIcon />
      Reservar por WhatsApp
    </a>
  );
}
