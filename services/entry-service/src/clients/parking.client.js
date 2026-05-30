const axios = require('axios');

const parkingApi = axios.create({
  baseURL: process.env.PARKING_SERVICE_URL || 'http://localhost:5002',
  headers: {
    'x-service-key': process.env.SERVICE_API_KEY,
  },
});

async function getParking(parkingId) {
  const response = await parkingApi.get(`/internal/parking/${parkingId}`);
  return response.data.data;
}

async function reserveSpace(parkingId) {
  const response = await parkingApi.post(`/internal/parking/${parkingId}/reserve`);
  return response.data.data;
}

async function releaseSpace(parkingId) {
  const response = await parkingApi.post(`/internal/parking/${parkingId}/release`);
  return response.data.data;
}

module.exports = { getParking, reserveSpace, releaseSpace };
