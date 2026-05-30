const prisma = require('@parking/database');
const { getPagination, buildPaginationMeta } = require('@parking/shared');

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

async function getUserById(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: Number(req.params.id) },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({ data: user });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getUsers, getUserById };
