require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const parkingRoutes = require('./parking/parking.routes');
const internalRoutes = require('./internal/internal.routes');
const { notFound, errorHandler } = require('@parking/shared');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'parking-service' });
});

app.use('/api/parking', parkingRoutes);
app.use('/internal', internalRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
