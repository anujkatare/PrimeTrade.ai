import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { readFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import path from 'path';

import logger from './config/logger.js';
import sequelize, { connectDB } from './config/db.js';
import apiRouter from './routes/index.js';
import errorHandler from './middleware/errorHandler.js';
import { seedDatabase } from './config/seeder.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Apply Security and Request parsing middlewares
app.use(helmet({
  contentSecurityPolicy: false, // Turn off CSP for Swagger-UI styles to render properly
}));

app.use(cors({
  origin: '*', // For development, allow any origin. In production, narrow it.
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Integrate Morgan HTTP request logger with winston stream
app.use(
  morgan(':remote-addr :method :url :status :res[content-length] - :response-time ms', {
    stream: {
      write: (message) => logger.http(message.trim())
    }
  })
);

// Load Swagger document
try {
  const swaggerDocument = JSON.parse(
    await readFile(new URL('./docs/swagger.json', import.meta.url))
  );
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  logger.info(`Swagger UI documentation available at http://localhost:${PORT}/api-docs`);
} catch (error) {
  logger.error('Failed to load Swagger JSON documentation file:', error);
}

// Public status check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the HotelBnB API. Access documentation at /api-docs',
    version: '1.0.0'
  });
});

// Bind routing namespace
app.use('/api/v1', apiRouter);

// Catch-all route (404)
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: `Endpoint not found: ${req.method} ${req.originalUrl}`
  });
});

// Global Error Handler
app.use(errorHandler);

// Connect DB, Sync models, and Start listening
const startServer = async () => {
  await connectDB();

  try {
    // Sync all defined models with database (force: false preserves data, alter: true updates schema)
    await sequelize.sync({ force: false, alter: true });
    logger.info('Database models successfully synchronized.');

    // Seed database if empty
    await seedDatabase();

    app.listen(PORT, () => {
      logger.info(`Server successfully started running on port ${PORT} in ${process.env.NODE_ENV} mode.`);
    });
  } catch (error) {
    logger.error('Failed to sync database models or start server:', error);
    process.exit(1);
  }
};

startServer();
