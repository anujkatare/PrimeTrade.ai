import { Sequelize } from 'sequelize';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from './logger.js';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DB_FILE 
  ? path.resolve(process.env.DB_FILE) 
  : path.join(__dirname, '../../database.sqlite');

logger.info(`Initializing Sequelize with SQLite database file at: ${dbPath}`);

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: (msg) => logger.debug(`Sequelize SQL: ${msg}`),
  define: {
    timestamps: true, // Auto-create createdAt and updatedAt
  }
});

export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established successfully with SQLite.');
  } catch (error) {
    logger.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

export default sequelize;
