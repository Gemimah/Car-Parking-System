const prisma = require('../config/prisma');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

async function createParking(req, res, next) {
  try {
    const { code, parkingName, availableSpaces, totalSpaces, location, feePerHour } = req.body;

    if (availableSpaces > totalSpaces) {
      return res.status(400).json({ message: 'Available spaces cannot exceed total spaces' });
    }

    const parking = await prisma.parking.create({
      data: {
        code,
        parkingName,
        availableSpaces,
        totalSpaces,
        location,
        feePerHour,
      },
    });

    return res.status(201).json({ message: 'Parking registered successfully', data: parking });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'Parking code already exists' });
    }

    return next(error);
  }
}

async function getParkings(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const search = req.query.search?.trim();
    const where = search
      ? {
          OR: [
            { code: { contains: search, mode: 'insensitive' } },
            { parkingName: { contains: search, mode: 'insensitive' } },
            { location: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [parkings, total] = await Promise.all([
      prisma.parking.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.parking.count({ where }),
    ]);

    return res.json({
      data: parkings,
      meta: buildPaginationMeta(total, page, limit),
    });
  } catch (error) {
    return next(error);
  }
}

async function getParkingById(req, res, next) {
  try {
    const parking = await prisma.parking.findUnique({
      where: { id: Number(req.params.id) },
    });

    if (!parking) {
      return res.status(404).json({ message: 'Parking not found' });
    }

    return res.json({ data: parking });
  } catch (error) {
    return next(error);
  }
}

async function updateParking(req, res, next) {
  try {
    const data = req.body;

    if (
      data.availableSpaces !== undefined &&
      data.totalSpaces !== undefined &&
      data.availableSpaces > data.totalSpaces
    ) {
      return res.status(400).json({ message: 'Available spaces cannot exceed total spaces' });
    }

    const parking = await prisma.parking.update({
      where: { id: Number(req.params.id) },
      data,
    });

    return res.json({ message: 'Parking updated successfully', data: parking });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Parking not found' });
    }

    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'Parking code already exists' });
    }

    return next(error);
  }
}

async function deleteParking(req, res, next) {
  try {
    await prisma.parking.delete({
      where: { id: Number(req.params.id) },
    });

    return res.json({ message: 'Parking deleted successfully' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Parking not found' });
    }

    return next(error);
  }
}

module.exports = {
  createParking,
  getParkings,
  getParkingById,
  updateParking,
  deleteParking,
};
