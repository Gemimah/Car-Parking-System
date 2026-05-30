const axios = require('axios');

const entryApi = axios.create({
  baseURL: process.env.ENTRY_SERVICE_URL || 'http://localhost:5003',
  headers: {
    'x-service-key': process.env.SERVICE_API_KEY,
  },
});

async function queryEntries(params) {
  const response = await entryApi.get('/internal/entries', { params });
  return response.data;
}

module.exports = { queryEntries };
