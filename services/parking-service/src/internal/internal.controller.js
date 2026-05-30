const prisma = require('@parking/database');

async function getParkingInternal(req, res, next) {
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

async function reserveSpace(req, res, next) {
  try {
    const parkingId = Number(req.params.id);

    const parking = await prisma.parking.updateMany({
      where: { id: parkingId, availableSpaces: { gte: 1 } },
      data: { availableSpaces: { decrement: 1 } },
    });

    if (parking.count === 0) {
      const existing = await prisma.parking.findUnique({ where: { id: parkingId } });
      if (!existing) {
        return res.status(404).json({ message: 'Parking not found' });
      }
      return res.status(400).json({ message: 'No available spaces in this parking' });
    }

    const updated = await prisma.parking.findUnique({ where: { id: parkingId } });
    return res.json({ message: 'Space reserved', data: updated });
  } catch (error) {
    return next(error);
  }
}

async function releaseSpace(req, res, next) {
  try {
    const parkingId = Number(req.params.id);
    const parking = await prisma.parking.findUnique({ where: { id: parkingId } });

    if (!parking) {
      return res.status(404).json({ message: 'Parking not found' });
    }

    if (parking.availableSpaces >= parking.totalSpaces) {
      return res.status(400).json({ message: 'Parking is already at full capacity' });
    }

    const updated = await prisma.parking.update({
      where: { id: parkingId },
      data: { availableSpaces: { increment: 1 } },
    });

    return res.json({ message: 'Space released', data: updated });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getParkingInternal, reserveSpace, releaseSpace };
