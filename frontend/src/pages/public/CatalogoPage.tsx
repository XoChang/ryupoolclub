import { useState } from 'react';
import { motion } from 'framer-motion';
import { useCatalogo } from '../../api/catalogo';
import { useAccesorios } from '../../api/accesorios';
import { SectionDivider } from '../../components/SectionDivider';
import { WhatsAppButton } from '../../components/WhatsAppButton';
import { ImageLightbox } from '../../components/ImageLightbox';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function CatalogoPage() {
  const { data: mesas, isLoading, isError, refetch } = useCatalogo();
  const { data: accesorios } = useAccesorios();
  const [imagenAmpliada, setImagenAmpliada] = useState<string | null>(null);

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <p className="text-gold text-xs tracking-widest2 uppercase mb-2">Catálogo</p>
          <h1 className="font-display text-3xl mb-1">Tipos de mesa</h1>
          <p className="text-textSecondary max-w-md">Tarifas por hora, sin sorpresas.</p>
        </div>
        <WhatsAppButton mensaje="Hola, tengo una consulta sobre las mesas" />
      </div>
      <SectionDivider className="mb-8" />

      {isLoading && (
        <div role="status" aria-busy="true" aria-label="Cargando catálogo" className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-56 border border-border animate-pulse bg-surfaceAlt/40" />
          ))}
        </div>
      )}

      {isError && (
        <div role="alert" className="border border-accent/40 p-6">
          <p className="text-textPrimary">No pudimos cargar el catálogo de mesas.</p>
          <button onClick={() => refetch()} className="mt-3 text-sm underline text-gold hover:text-gold-bright">
            Reintentar
          </button>
        </div>
      )}

      {!isLoading && !isError && (!mesas || mesas.length === 0) && (
        <p className="text-textSecondary">Aún no hay mesas publicadas.</p>
      )}

      {!isLoading && !isError && mesas && mesas.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          {mesas.map((mesa, i) => (
            <motion.article
              key={mesa.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.06, ease: EASE_OUT }}
              className="group border border-border hover:border-borderStrong transition-colors flex flex-col"
            >
              <button
                type="button"
                onClick={() => setImagenAmpliada(mesa.fotoUrl)}
                aria-label={`Ver foto de ${mesa.nombre} en detalle`}
                className="aspect-[4/3] overflow-hidden border-b border-border bg-surfaceAlt cursor-zoom-in"
              >
                <img
                  src={mesa.fotoUrl}
                  alt=""
                  loading="lazy"
                  width={320}
                  height={240}
                  className="h-full w-full object-cover grayscale-[10%] transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.visibility = 'hidden';
                  }}
                />
              </button>
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-xl">{mesa.nombre}</h2>
                  <span className="shrink-0 text-gold text-lg">S/ {mesa.precioHora.toFixed(0)}<span className="text-textMuted text-xs">/h</span></span>
                </div>
                <p className="text-textSecondary text-sm mt-2 flex-1">{mesa.descripcion}</p>
                <WhatsAppButton
                  mensaje={`Hola, quiero reservar ${mesa.nombre}`}
                  className="mt-4 w-full justify-center"
                />
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {accesorios && accesorios.length > 0 && (
        <>
          <SectionDivider className="my-12" />
          <div className="mb-8">
            <p className="text-gold text-xs tracking-widest2 uppercase mb-2">Accesorios</p>
            <h2 className="font-display text-2xl mb-1">Tacos, tizas y más</h2>
            <p className="text-textSecondary max-w-md">Todo lo que necesitas para tu partida, disponible en el local.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {accesorios.map((item, i) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.06, ease: EASE_OUT }}
                className="group border border-border hover:border-borderStrong transition-colors flex flex-col"
              >
                {item.fotoUrl && (
                  <button
                    type="button"
                    onClick={() => setImagenAmpliada(item.fotoUrl)}
                    aria-label={`Ver foto de ${item.nombre} en detalle`}
                    className="aspect-[4/3] overflow-hidden border-b border-border bg-surfaceAlt cursor-zoom-in"
                  >
                    <img
                      src={item.fotoUrl}
                      alt=""
                      loading="lazy"
                      width={320}
                      height={240}
                      className="h-full w-full object-cover grayscale-[10%] transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.visibility = 'hidden';
                      }}
                    />
                  </button>
                )}
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-xl">{item.nombre}</h3>
                    <span className="shrink-0 text-gold text-lg">S/ {item.precioVenta.toFixed(2)}</span>
                  </div>
                  {item.descripcion && <p className="text-textSecondary text-sm mt-2 flex-1">{item.descripcion}</p>}
                  {item.disponible ? (
                    <WhatsAppButton
                      mensaje={`Hola, quiero comprar ${item.nombre}`}
                      className="mt-4 w-full justify-center"
                    />
                  ) : (
                    <p className="mt-4 text-center text-textMuted text-xs tracking-wideish uppercase border border-border py-3">Agotado</p>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </>
      )}

      <ImageLightbox src={imagenAmpliada} onClose={() => setImagenAmpliada(null)} />
    </main>
  );
}
