const app = require('./app');
const prisma = require('./config/prisma');

const port = process.env.PORT || 5000;

const server = app.listen(port, () => {
  console.log(`Smart Parking API running on http://localhost:${port}`);
  console.log(`Swagger docs available at http://localhost:${port}/api-docs`);
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
});
