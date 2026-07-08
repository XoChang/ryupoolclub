# RYU POOL CLUB

Código real generado a partir del pipeline de la fábrica de software (`output/20260707-1500/`).
Backend en Firebase (Cloud Functions + Firestore + Storage + Authentication), frontend en React + Vite.

## Estado actual

- ✅ `functions/` compila limpio en TypeScript strict (`npx tsc --noEmit`) y con `npm run build`.
- ✅ `frontend/` compila y hace build de producción con Vite (`npm run build`), con code-splitting confirmado.
- ✅ Diseño aplicado (paleta negro/rojo/caoba, tipografía japonesa, animaciones con Framer Motion).
- ✅ Conectado a Firebase real: login hecho, base Firestore `ryupoolclub` creada (con PITR), sitio de Hosting `ryupoolclub-api` creado, Web App propia registrada y `frontend/.env` con la config real.
- ⚠️ Falta crear el bucket de Storage propio (paso manual, ver abajo) y hacer el primer deploy.
- ⚠️ No hay tests escritos aún (unit/integración contra el emulador, E2E) ni el archivo `.eslintrc`.

## Proyecto Firebase compartido con tu portafolio (`portfolio-jasc`)

Este proyecto **reutiliza tu proyecto Firebase existente** (`portfolio-jasc`), donde ya corre tu
portafolio (y ya tiene facturación/Blaze habilitada, por eso lo usamos en vez de crear uno nuevo).
Para no arriesgar nada de lo que ya tienes ahí, RYU POOL CLUB usa recursos **propios y aislados**
dentro del mismo proyecto:

| Recurso | Lo que ya usa tu portafolio | Lo que usa RYU POOL CLUB | Estado |
|---|---|---|---|
| Firestore | Base `(default)` | Base con nombre **`ryupoolclub`** (reglas propias) | ✅ Creada, con PITR |
| Storage | Bucket por defecto `portfolio-jasc.firebasestorage.app` | Bucket propio **`portfolio-jasc-ryupoolclub`** (reglas propias) | ⚠️ Pendiente (manual, ver abajo) |
| Hosting | Sitio `portfolio-jasc` (el de tu portafolio) | Sitio adicional **`ryupoolclub-api`** (solo expone `/api/**`) | ✅ Creado |
| Authentication | Tus usuarios actuales (si los hay) | Mismo servicio; admins de RYU POOL CLUB se identifican por el custom claim `rol: "admin"` | ⚠️ Verificar que Email/Password esté habilitado |
| Apps (config SDK) | App "Portfolio" | App **"RYU POOL CLUB"** propia | ✅ Creada |
| Cloud Functions | Las que ya tengas (si tienes) | Funciones nuevas: `api`, `onReservaPagada`, `enviarRecordatorios` | Pendiente de deploy |

`firebase.json` está configurado para que `firebase deploy --only firestore` y `--only storage`
**solo toquen la base `ryupoolclub` y el bucket `portfolio-jasc-ryupoolclub`** — nunca las reglas
de tu base `(default)` ni de tu bucket por defecto.

## Lo que falta (pasos que solo tú puedes hacer)

1. **Crear el bucket de Storage propio** — el Firebase CLI no tiene comando para esto (lo verifiqué), hazlo desde la consola:
   - [Firebase Console](https://console.firebase.google.com/project/portfolio-jasc/storage) → **Storage** → botón para **agregar un bucket de Cloud Storage** adicional
   - Nombre: `portfolio-jasc-ryupoolclub`, región `southamerica-east1` (misma que la base Firestore)
   - Si ese nombre ya está tomado globalmente, cámbialo en `functions/src/infrastructure/storage/FirebaseStorageAdapter.ts` (`RYUPOOLCLUB_BUCKET_NAME`) y en `firebase.json` (`storage[0].bucket`)

2. **Verificar Authentication con Email/Password:**
   - [Consola](https://console.firebase.google.com/project/portfolio-jasc/authentication/providers) → Authentication → Sign-in method → habilita **Email/Password** si no lo está

3. **Crear tu usuario admin:**
   - Consola → Authentication → Users → **Add user** → tu correo y contraseña
   - Luego, en tu terminal:
     \`\`\`bash
     cd ryupoolclub/functions
     npm install
     npx tsx scripts/asignarRolAdmin.ts tu-correo@ejemplo.com
     \`\`\`

4. **Deploy:**
   \`\`\`bash
   cd ryupoolclub/functions
   npm run build
   cd ..
   npx firebase deploy --only functions,firestore,storage,hosting:ryupoolclub-api --project=portfolio-jasc
   \`\`\`

## Emuladores en local (no requieren nada de lo anterior)

\`\`\`bash
cd functions && npm install
npx firebase emulators:start
\`\`\`

## Frontend

`frontend/.env` ya tiene la config real de Firebase. Solo falta instalar y correr:

\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`

## Lo que falta para llegar al 100% de lo documentado en el pipeline

- Tests (unit + integración contra Firestore Emulator, E2E con Playwright) — ver `output/20260707-1500/06-qa.md`.
- Componentes de frontend restantes del panel admin (calendario, gestión de reservas, CRUD de catálogo) — hoy solo están el login y un dashboard mínimo real.
- CI/CD (`.github/workflows/pipeline.yml`) — ver `output/20260707-1500/07-devops.md` para el YAML completo, listo para copiar (ajustar los `--only` de Firestore/Storage al esquema de esta sección).
- Bot de WhatsApp con menú conversacional (H5.4) — marcado como fase 2 en el plan.
