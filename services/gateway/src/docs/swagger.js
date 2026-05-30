const swaggerJsdoc = require('swagger-jsdoc');

module.exports = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Smart Car Parking - Microservices API',
      version: '2.0.0',
      description:
        'Test all parking system APIs through the API Gateway. Login first, copy the JWT token, then authorize protected routes.',
    },
    servers: [{ url: 'http://localhost:5000', description: 'API Gateway' }],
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
      { name: 'Auth', description: 'Signup, OTP, login' },
      { name: 'Parking', description: 'Parking management' },
      { name: 'Entries', description: 'Car entry and exit' },
      { name: 'Reports', description: 'Admin reports' },
    ],
    paths: {
      '/api/auth/signup': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['firstName', 'lastName', 'email', 'password'],
                  properties: {
                    firstName: { type: 'string', example: 'John' },
                    lastName: { type: 'string', example: 'Doe' },
                    email: { type: 'string', example: 'john@gmail.com' },
                    password: { type: 'string', example: '123456' },
                  },
                },
              },
            },
          },
          responses: { 201: { description: 'User registered' } },
        },
      },
      '/api/auth/verify-otp': {
        post: {
          tags: ['Auth'],
          summary: 'Verify OTP',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'otp'],
                  properties: {
                    email: { type: 'string', example: 'john@gmail.com' },
                    otp: { type: 'string', example: '123456' },
                  },
                },
              },
            },
          },
          responses: { 200: { description: 'Account verified' } },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login and get JWT token',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', example: 'admin@parking.rw' },
                    password: { type: 'string', example: 'Admin@123' },
                  },
                },
              },
            },
          },
          responses: { 200: { description: 'Returns JWT token' } },
        },
      },
      '/api/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Get logged-in user profile',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'Current user profile' } },
        },
      },
      '/api/parking': {
        get: {
          tags: ['Parking'],
          summary: 'List parking areas',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', example: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', example: 10 } },
          ],
          responses: { 200: { description: 'Parking list' } },
        },
        post: {
          tags: ['Parking'],
          summary: 'Register parking (Admin only)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    code: { type: 'string', example: 'PK001' },
                    parkingName: { type: 'string', example: 'Kigali City Parking' },
                    availableSpaces: { type: 'integer', example: 50 },
                    totalSpaces: { type: 'integer', example: 50 },
                    location: { type: 'string', example: 'Kigali' },
                    feePerHour: { type: 'number', example: 500 },
                  },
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
          summary: 'Register car entry',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    plateNumber: { type: 'string', example: 'RAD123A' },
                    parkingId: { type: 'integer', example: 1 },
                  },
                },
              },
            },
          },
          responses: { 201: { description: 'Entry registered' } },
        },
      },
      '/api/entries/out/{id}': {
        put: {
          tags: ['Entries'],
          summary: 'Register car exit',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer', example: 1 },
            },
          ],
          responses: { 200: { description: 'Exit registered' } },
        },
      },
      '/api/reports/outgoing': {
        get: {
          tags: ['Reports'],
          summary: 'Outgoing cars report (Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'startDate', in: 'query', schema: { type: 'string', example: '2026-05-01' } },
            { name: 'endDate', in: 'query', schema: { type: 'string', example: '2026-05-29' } },
          ],
          responses: { 200: { description: 'Outgoing report' } },
        },
      },
      '/api/reports/entered': {
        get: {
          tags: ['Reports'],
          summary: 'Entered cars report (Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'startDate', in: 'query', schema: { type: 'string', example: '2026-05-01' } },
            { name: 'endDate', in: 'query', schema: { type: 'string', example: '2026-05-29' } },
          ],
          responses: { 200: { description: 'Entered report' } },
        },
      },
    },
  },
  apis: [],
});
