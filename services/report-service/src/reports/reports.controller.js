const entryClient = require('../clients/entry.client');

async function outgoingReport(req, res, next) {
  try {
    const result = await entryClient.queryEntries({
      ...req.query,
      status: 'OUT',
      dateField: 'exitDateTime',
      sumCharged: 'true',
    });

    return res.json({
      data: result.data,
      totalAmountCollected: result.totalAmountCollected,
      meta: result.meta,
    });
  } catch (error) {
    const status = error.response?.status || 500;
    const message = error.response?.data?.message || 'Failed to generate outgoing report';
    return res.status(status).json({ message });
  }
}

async function enteredReport(req, res, next) {
  try {
    const result = await entryClient.queryEntries({
      ...req.query,
      dateField: 'entryDateTime',
    });

    return res.json({
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    const status = error.response?.status || 500;
    const message = error.response?.data?.message || 'Failed to generate entered report';
    return res.status(status).json({ message });
  }
}

module.exports = { outgoingReport, enteredReport };
