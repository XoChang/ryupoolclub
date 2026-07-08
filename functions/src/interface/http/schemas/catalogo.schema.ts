import { z } from 'zod';

export const IMAGEN_MAX_BYTES = 5 * 1024 * 1024;
export const IMAGEN_MIME_PERMITIDOS = ['image/jpeg', 'image/png'];

export const tipoMesaInputSchema = z.object({
  nombre: z.string().trim().min(1).max(80),
  tipo: z.enum(['POOL', 'BILLAR', 'SNOOKER']),
  descripcion: z.string().trim().max(500).default(''),
  fotoUrl: z.string().trim().url(),
  precioHora: z.coerce.number().positive(),
  activa: z.boolean().default(true),
});
