import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, type Variants } from 'framer-motion';
import { SealMark } from '../../components/SealMark';
import { SectionDivider } from '../../components/SectionDivider';
import { WhatsAppButton } from '../../components/WhatsAppButton';
import { ImageLightbox } from '../../components/ImageLightbox';
import { useCatalogo } from '../../api/catalogo';
import { useAccesorios } from '../../api/accesorios';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

const PASOS = [
  { numero: '01', titulo: 'Elige tu mesa', texto: 'Pool, billar o snooker — mira tarifas por hora antes de escribirnos.' },
  { numero: '02', titulo: 'Escríbenos por WhatsApp', texto: 'Dinos qué mesa y a qué hora quieres jugar. Respuesta rápida.' },
  { numero: '03', titulo: 'Confirmamos tu mesa', texto: 'Te confirmamos el horario directo por WhatsApp.' },
];

export function LandingPage() {
  const { data: mesas } = useCatalogo();
  const mesasDestacadas = mesas?.slice(0, 3) ?? [];
  const { data: accesorios } = useAccesorios();
  const accesoriosDestacados = accesorios?.slice(0, 3) ?? [];
  const [imagenAmpliada, setImagenAmpliada] = useState<string | null>(null);

  return (
    <div>
      {/* Hero — composición asimétrica: wordmark grande a la izquierda, sello + línea vertical a la derecha */}
      <motion.section
        variants={container}
        initial="hidden"
        animate="show"
        className="relative mx-auto max-w-5xl px-6 pt-14 pb-16 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 items-start"
      >
        <div>
          <motion.p variants={item} className="text-gold text-xs tracking-widest2 uppercase mb-5">
            Billar · Pool · Snooker
          </motion.p>
          <motion.h1 variants={item} className="font-display text-5xl sm:text-6xl leading-[1.05] text-textPrimary">
            RYU
            <br />
            <span style={{ WebkitTextStroke: '1px #C9A24B', color: 'transparent' }}>POOL</span>
            <br />
            CLUB
          </motion.h1>
          <motion.p variants={item} className="mt-6 max-w-md text-textSecondary leading-relaxed">
            Un salón de billar pensado para la calma antes del golpe preciso. Mesas profesionales,
            ambiente sobrio, reserva directo por WhatsApp.
          </motion.p>
          <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-4">
            <WhatsAppButton mensaje="Hola, quiero reservar una mesa en RYU POOL CLUB" />
            <Link to="/mesas" className="text-sm tracking-wideish uppercase text-textSecondary hover:text-gold transition-colors underline underline-offset-4">
              Ver mesas y tarifas
            </Link>
          </motion.div>
        </div>

        <motion.div variants={item} className="hidden md:flex flex-col items-center gap-4 pt-2">
          <SealMark size={56} />
          <span className="h-28 w-px bg-gradient-to-b from-gold-dim via-border to-transparent" aria-hidden="true" />
        </motion.div>
      </motion.section>

      <div className="mx-auto max-w-5xl px-6">
        <SectionDivider />
      </div>

      {/* Info: horario / ubicación / contacto — barra compacta de 3 columnas, sin relleno excesivo */}
      <section className="mx-auto max-w-5xl px-6 py-10 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border">
        <div className="py-4 sm:py-0 sm:px-6 first:sm:pl-0">
          <p className="text-gold text-xs tracking-widest2 uppercase mb-1">Horario</p>
          <p className="text-lg">12:00 — 00:00</p>
          <p className="text-textSecondary text-sm">Todos los días</p>
        </div>
        <div className="py-4 sm:py-0 sm:px-6">
          <p className="text-gold text-xs tracking-widest2 uppercase mb-1">Ubicación</p>
          <p className="text-lg">Av. Ejemplo 123</p>
          <p className="text-textSecondary text-sm">Lima, Perú</p>
        </div>
        <div className="py-4 sm:py-0 sm:px-6 last:sm:pr-0">
          <p className="text-gold text-xs tracking-widest2 uppercase mb-1">Contacto</p>
          <p className="text-lg">WhatsApp directo</p>
          <p className="text-textSecondary text-sm">Respuesta rápida</p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6">
        <SectionDivider />
      </div>

      {/* Cómo reservar */}
      <section className="mx-auto max-w-5xl px-6 py-14">
        <p className="text-gold text-xs tracking-widest2 uppercase mb-8">Cómo reservar</p>
        <div className="grid gap-8 sm:grid-cols-3">
          {PASOS.map((paso, i) => (
            <motion.div
              key={paso.numero}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: EASE_OUT }}
            >
              <p className="font-display text-3xl text-gold-dim mb-3">{paso.numero}</p>
              <h3 className="font-display text-lg mb-2">{paso.titulo}</h3>
              <p className="text-textSecondary text-sm leading-relaxed">{paso.texto}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6">
        <SectionDivider />
      </div>

      {/* Catálogo destacado */}
      <section className="mx-auto max-w-5xl px-6 py-14">
        <div className="flex items-baseline justify-between mb-8">
          <p className="text-gold text-xs tracking-widest2 uppercase">Nuestras mesas</p>
          <Link to="/mesas" className="text-sm text-textSecondary hover:text-gold transition-colors">Ver todas →</Link>
        </div>

        {mesasDestacadas.length === 0 ? (
          <p className="text-textSecondary text-sm">El catálogo se está actualizando — vuelve pronto.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {mesasDestacadas.map((mesa, i) => (
              <motion.div
                key={mesa.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: EASE_OUT }}
                className="group border border-border hover:border-borderStrong transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setImagenAmpliada(mesa.fotoUrl)}
                  aria-label={`Ver foto de ${mesa.nombre} en detalle`}
                  className="aspect-[4/3] overflow-hidden border-b border-border bg-surfaceAlt cursor-zoom-in block w-full"
                >
                  <img
                    src={mesa.fotoUrl}
                    alt=""
                    loading="lazy"
                    width={300}
                    height={225}
                    className="h-full w-full object-cover grayscale-[10%] transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.visibility = 'hidden';
                    }}
                  />
                </button>
                <div className="p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display">{mesa.nombre}</h3>
                    <span className="text-gold text-sm">S/ {mesa.precioHora.toFixed(0)}/h</span>
                  </div>
                  <WhatsAppButton mensaje={`Hola, quiero reservar ${mesa.nombre}`} className="mt-3 w-full justify-center !text-xs !py-2" />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {accesoriosDestacados.length > 0 && (
        <>
          <div className="mx-auto max-w-5xl px-6">
            <SectionDivider />
          </div>

          {/* Accesorios destacados */}
          <section className="mx-auto max-w-5xl px-6 py-14">
            <div className="flex items-baseline justify-between mb-8">
              <p className="text-gold text-xs tracking-widest2 uppercase">Accesorios</p>
              <Link to="/mesas" className="text-sm text-textSecondary hover:text-gold transition-colors">Ver todos →</Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {accesoriosDestacados.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.5, delay: i * 0.08, ease: EASE_OUT }}
                  className="group border border-border hover:border-borderStrong transition-colors"
                >
                  {item.fotoUrl && (
                    <button
                      type="button"
                      onClick={() => setImagenAmpliada(item.fotoUrl)}
                      aria-label={`Ver foto de ${item.nombre} en detalle`}
                      className="aspect-[4/3] overflow-hidden border-b border-border bg-surfaceAlt cursor-zoom-in block w-full"
                    >
                      <img
                        src={item.fotoUrl}
                        alt=""
                        loading="lazy"
                        width={300}
                        height={225}
                        className="h-full w-full object-cover grayscale-[10%] transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.visibility = 'hidden';
                        }}
                      />
                    </button>
                  )}
                  <div className="p-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display">{item.nombre}</h3>
                      <span className="text-gold text-sm">S/ {item.precioVenta.toFixed(2)}</span>
                    </div>
                    {item.disponible ? (
                      <WhatsAppButton mensaje={`Hola, quiero comprar ${item.nombre}`} className="mt-3 w-full justify-center !text-xs !py-2" />
                    ) : (
                      <p className="mt-3 text-center text-textMuted text-xs tracking-wideish uppercase border border-border py-2">Agotado</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        </>
      )}

      <ImageLightbox src={imagenAmpliada} onClose={() => setImagenAmpliada(null)} />
    </div>
  );
}
