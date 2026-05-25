const prisma = require('../config/prisma');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

function getDateRange(query, fieldName) {
  const where = {};

  if (query.startDate || query.endDate) {
    where[fieldName] = {};
  }

  if (query.startDate) {
    where[fieldName].gte = new Date(query.startDate);
  }

  if (query.endDate) {
    where[fieldName].lte = new Date(query.endDate);
  }

  return where;
}

async function outgoingReport(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const where = {
      status: 'OUT',
      ...getDateRange(req.query, 'exitDateTime'),
    };

    const [entries, total, aggregate] = await Promise.all([
      prisma.carEntry.findMany({
        where,
        skip,
        take: limit,
        orderBy: { exitDateTime: 'desc' },
        include: {
          parking: true,
          user: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
        },
      }),
      prisma.carEntry.count({ where }),
      prisma.carEntry.aggregate({
        where,
        _sum: { chargedAmount: true },
      }),
    ]);

    return res.json({
      data: entries,
      totalAmountCollected: aggregate._sum.chargedAmount || 0,
      meta: buildPaginationMeta(total, page, limit),
    });
  } catch (error) {
    return next(error);
  }
}

async function enteredReport(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const where = getDateRange(req.query, 'entryDateTime');

    const [entries, total] = await Promise.all([
      prisma.carEntry.findMany({
        where,
        skip,
        take: limit,
        orderBy: { entryDateTime: 'desc' },
        include: {
          parking: true,
          user: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
        },
      }),
      prisma.carEntry.count({ where }),
    ]);

    return res.json({
      data: entries,
      meta: buildPaginationMeta(total, page, limit),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { outgoingReport, enteredReport };
