import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import i18next from 'i18next';
import i18nextBackend from 'i18next-fs-backend';
import i18nextMiddleware from 'i18next-http-middleware';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './docs/swagger';
import { errorHandler } from './middleware/error.middleware';
import logger from './utils/logger';

// Initialize i18next
i18next
  .use(i18nextBackend)
  .use(i18nextMiddleware.LanguageDetector)
  .init({
    backend: {
      loadPath: path.join(__dirname, 'locales/{{lng}}/{{ns}}.json'),
    },
    fallbackLng: 'en',
    preload: ['en', 'tr'],
    ns: ['common', 'auth'],
    defaultNS: 'common',
  });

const app: Express = express();

// Security Middleware
app.use(helmet());

// CORS Configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*', // Adjust in .env for production
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  }),
);

// Compression Configuration
app.use(
  compression({
    level: 6, // Balanced setting for speed/ratio
    threshold: 10 * 1024, // Only compress responses > 10KB
    filter: (req, res) => {
      if (req.headers['x-no-compression']) {
        return false;
      }
      return compression.filter(req, res);
    },
  }),
);

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes',
});
app.use(limiter);

// I18n Middleware
app.use(i18nextMiddleware.handle(i18next));

// Parsing Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request Logger
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// Swagger Docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Root Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    name: 'Node Express RESTful API',
    version: '1.0.0',
    description: 'Professional Node.js Express API with TypeScript',
    documentation: '/api-docs',
    health_check: '/health',
    status: 'running',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

/**
 * @openapi
 * /health:
 *   get:
 *     tags:
 *       - Health
 *     summary: Health check endpoint
 *     responses:
 *       200:
 *         description: Server is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 message:
 *                   type: string
 *                   example: Welcome
 */
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: req.t('common.welcome') });
});

// Import and use routes here...
import authRoutes from './modules/auth/auth.routes';
import postsRoutes from './modules/posts/posts.routes';

app.use('/api/auth', authRoutes);
app.use('/api/posts', postsRoutes);

// Error Handling
app.use(errorHandler);

export default app;
