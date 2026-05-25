const prisma = require('../config/prisma');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

async function getUsers(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          verified: true,
          createdAt: true,
        },
      }),
      prisma.user.count(),
    ]);

    return res.json({
      data: users,
      meta: buildPaginationMeta(total, page, limit),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getUsers };
