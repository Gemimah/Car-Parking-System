require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');

const app = express();
const port = process.env.PORT || 5000;

const services = {
  auth: process.env.AUTH_SERVICE_URL || 'http://localhost:5001',
  parking: process.env.PARKING_SERVICE_URL || 'http://localhost:5002',
  entry: process.env.ENTRY_SERVICE_URL || 'http://localhost:5003',
  report: process.env.REPORT_SERVICE_URL || 'http://localhost:5004',
};

function createServiceProxy(target, name, apiPrefix) {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    // Express strips the mount path (/api/auth) before proxying; restore full path for services.
    pathRewrite: (path) => {
      if (!path || path === '/') {
        return apiPrefix;
      }
      return `${apiPrefix}${path.startsWith('/') ? path : `/${path}`}`;
    },
    on: {
      error: (error, req, res) => {
        console.error(`[gateway] ${name} proxy error:`, error.message);
        if (!res.headersSent) {
          res.status(503).json({ message: `${name} service is unavailable` });
        }
      },
    },
  });
}

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  })
);
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'api-gateway',
    routes: {
      auth: services.auth,
      parking: services.parking,
      entry: services.entry,
      report: services.report,
    },
  });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/auth', createServiceProxy(services.auth, 'auth', '/api/auth'));
app.use('/api/users', createServiceProxy(services.auth, 'auth', '/api/users'));
app.use('/api/parking', createServiceProxy(services.parking, 'parking', '/api/parking'));
app.use('/api/entries', createServiceProxy(services.entry, 'entry', '/api/entries'));
app.use('/api/reports', createServiceProxy(services.report, 'report', '/api/reports'));

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

app.listen(port, () => {
  console.log(`API Gateway running on http://localhost:${port}`);
  console.log(`Swagger docs: http://localhost:${port}/api-docs`);
  console.log('Proxying to:');
  console.log(`  auth    -> ${services.auth}`);
  console.log(`  parking -> ${services.parking}`);
  console.log(`  entry   -> ${services.entry}`);
  console.log(`  report  -> ${services.report}`);
});
