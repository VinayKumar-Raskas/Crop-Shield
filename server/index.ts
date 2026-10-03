import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRouter from './routes/api';
import { checkDatabaseConnection } from './db';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const HOST = '0.0.0.0';

// Middleware
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Request Logger
app.use((req, _res, next) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl}`);
  }
  next();
});

// API Routes
app.use('/api', apiRouter);

import path from 'path';
import fs from 'fs';

// Serve frontend static assets if dist exists
const distPath = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  // Root fallback for API-only mode
  app.get('/', (_req, res) => {
    res.json({
      name: 'CropShield AI API Backend',
      version: '2.0.0',
      status: 'online',
      endpoints: {
        health: '/api/health',
        auth: '/api/auth',
        dashboard: '/api/dashboard',
        farms: '/api/farms',
        crops: '/api/crops',
        scans: '/api/scans',
        notifications: '/api/notifications',
      },
    });
  });
}

// Start Server
app.listen(PORT, HOST, async () => {
  console.log(`\n🌱 =================================================`);
  console.log(`🚀 CropShield AI Server running on http://${HOST}:${PORT}`);
  console.log(`📡 API Endpoints live under http://${HOST}:${PORT}/api`);
  console.log(`🌱 =================================================\n`);

  await checkDatabaseConnection();
});

export default app;
