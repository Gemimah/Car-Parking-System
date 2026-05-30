const app = require('./app');
const prisma = require('@parking/database');

const port = process.env.PORT || 5002;

const server = app.listen(port, () => {
  console.log(`Parking service running on http://localhost:${port}`);
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
});
