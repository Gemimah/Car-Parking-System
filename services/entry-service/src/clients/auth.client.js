const axios = require('axios');

const authApi = axios.create({
  baseURL: process.env.AUTH_SERVICE_URL || 'http://localhost:5001',
  headers: {
    'x-service-key': process.env.SERVICE_API_KEY,
  },
});

async function getUser(userId) {
  const response = await authApi.get(`/api/users/${userId}`);
  return response.data.data;
}

module.exports = { getUser };
