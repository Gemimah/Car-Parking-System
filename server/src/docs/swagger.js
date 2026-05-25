const swaggerJsdoc = require('swagger-jsdoc');

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Smart Car Parking Management API',
      version: '1.0.0',
      description: 'RESTful APIs for authentication, parking, car entry/exit, and reports.',
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Local development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    tags: [
      { name: 'Auth' },
      { name: 'Parking' },
      { name: 'Entries' },
      { name: 'Reports' },
      { name: 'Users' },
    ],
    paths: {
      '/api/auth/signup': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user and send OTP',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                example: {
                  firstName: 'John',
                  lastName: 'Doe',
                  email: 'john@gmail.com',
                  password: '123456',
                  role: 'ATTENDANT',
                },
              },
            },
          },
          responses: {
            201: { description: 'User registered' },
            409: { description: 'Email already registered' },
          },
        },
      },
      '/api/auth/verify-otp': {
        post: {
          tags: ['Auth'],
          summary: 'Verify signup OTP',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                example: { email: 'john@gmail.com', otp: '123456' },
              },
            },
          },
          responses: {
            200: { description: 'Account verified' },
            400: { description: 'Invalid or expired OTP' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login and receive JWT',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                example: { email: 'john@gmail.com', password: '123456' },
              },
            },
          },
          responses: {
            200: { description: 'Login successful' },
            401: { description: 'Invalid credentials' },
          },
        },
      },
      '/api/parking': {
        get: {
          tags: ['Parking'],
          summary: 'List parking records',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'Parking list' } },
        },
        post: {
          tags: ['Parking'],
          summary: 'Register a parking area',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                example: {
                  code: 'PK001',
                  parkingName: 'Kigali City Parking',
                  availableSpaces: 50,
                  totalSpaces: 50,
                  location: 'Kigali',
                  feePerHour: 500,
                },
              },
            },
          },
          responses: { 201: { description: 'Parking created' } },
        },
      },
      '/api/entries/in': {
        post: {
          tags: ['Entries'],
          summary: 'Register an incoming car and generate a ticket',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                example: { plateNumber: 'RAD123A', parkingId: 1 },
              },
            },
          },
          responses: { 201: { description: 'Entry registered' } },
        },
      },
      '/api/entries/out/{id}': {
        put: {
          tags: ['Entries'],
          summary: 'Register car exit and generate a bill',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' },
            },
          ],
          responses: { 200: { description: 'Exit registered' } },
        },
      },
      '/api/reports/outgoing': {
        get: {
          tags: ['Reports'],
          summary: 'Outgoing cars report between dates',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' } },
            { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' } },
          ],
          responses: { 200: { description: 'Outgoing report' } },
        },
      },
      '/api/reports/entered': {
        get: {
          tags: ['Reports'],
          summary: 'Entered cars report between dates',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' } },
            { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' } },
          ],
          responses: { 200: { description: 'Entered report' } },
        },
      },
    },
  },
  apis: [],
});

module.exports = swaggerSpec;
