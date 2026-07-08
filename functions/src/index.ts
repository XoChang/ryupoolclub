import { initializeApp } from 'firebase-admin/app';
import { onRequest } from 'firebase-functions/v2/https';
import express from 'express';
import cors from 'cors';

import { mesasPublicRouter } from './interface/http/public/mesas.routes';
import { accesoriosPublicRouter } from './interface/http/public/accesorios.routes';
import { mesasAdminRouter } from './interface/http/admin/mesas.routes';
import { dashboardAdminRouter } from './interface/http/admin/dashboard.routes';
import { sesionesAdminRouter } from './interface/http/admin/sesiones.routes';
import { clientesAdminRouter } from './interface/http/admin/clientes.routes';
import { auditoriaAdminRouter } from './interface/http/admin/auditoria.routes';
import { inventarioAdminRouter } from './interface/http/admin/inventario.routes';

initializeApp();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));

app.use('/api', mesasPublicRouter);
app.use('/api', accesoriosPublicRouter);
app.use('/api', mesasAdminRouter);
app.use('/api', dashboardAdminRouter);
app.use('/api', sesionesAdminRouter);
app.use('/api', clientesAdminRouter);
app.use('/api', auditoriaAdminRouter);
app.use('/api', inventarioAdminRouter);

export const api = onRequest({ region: 'us-central1', invoker: 'public' }, app);
