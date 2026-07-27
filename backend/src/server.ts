import dotenv from 'dotenv';
dotenv.config();

import { createApp } from './app';

const PORT = process.env.PORT || 4000;
const app = createApp();

app.listen(PORT, () => {
  console.log('===================================================================');
  console.log(`🛡️  VENTAPLUS POS PRO - SERVIDOR API REST TRANSACCIONAL`);
  console.log(`🌐  Servidor escuchando en: http://localhost:${PORT}/api/v1`);
  console.log(`🏥  Healthcheck en:          http://localhost:${PORT}/health`);
  console.log('===================================================================');
});
