const prisma = require('../config/prisma');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

function calculateBill(entryDateTime, exitDateTime, feePerHour) {
  const millisecondsParked = exitDateTime.getTime() - entryDateTime.getTime();
  const hoursParked = Math.max(Math.ceil(millisecondsParked / (1000 * 60 * 60)), 1);
  const chargedAmount = hoursParked * feePerHour;

  return { hoursParked, chargedAmount };
}

async function registerEntry(req, res, next) {
  try {
    const { plateNumber, parkingId } = req.body;
    const userId = req.body.userId || req.user.id;

    const result = await prisma.$transaction(async (tx) => {
      const parking = await tx.parking.findUnique({
        where: { id: Number(parkingId) },
      });

      if (!parking) {
        const error = new Error('Parking not found');
        error.statusCode = 404;
        throw error;
      }

      if (parking.availableSpaces < 1) {
        const error = new Error('No available spaces in this parking');
        error.statusCode = 400;
        throw error;
      }

      const openEntry = await tx.carEntry.findFirst({
        where: {
          plateNumber,
          parkingId: Number(parkingId),
          status: 'IN',
        },
      });

      if (openEntry) {
        const error = new Error('This car is already registered as parked here');
        error.statusCode = 409;
        throw error;
      }

      const entry = await tx.carEntry.create({
        data: {
          plateNumber,
          parkingId: Number(parkingId),
          userId: Number(userId),
        },
        include: {
          parking: true,
          user: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
        },
      });

      await tx.parking.update({
        where: { id: Number(parkingId) },
        data: { availableSpaces: { decrement: 1 } },
      });

      return entry;
    });

    return res.status(201).json({
      message: 'Car entry registered successfully',
      ticket: {
        ticketNumber: `TCK-${result.id.toString().padStart(6, '0')}`,
        plateNumber: result.plateNumber,
        parkingCode: result.parking.code,
        parkingName: result.parking.parkingName,
        entryDateTime: result.entryDateTime,
        feePerHour: result.parking.feePerHour,
      },
      data: result,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    return next(error);
  }
}

async function registerExit(req, res, next) {
  try {
    const entryId = Number(req.params.id);

    const result = await prisma.$transaction(async (tx) => {
      const entry = await tx.carEntry.findUnique({
        where: { id: entryId },
        include: { parking: true },
      });

      if (!entry) {
        const error = new Error('Car entry not found');
        error.statusCode = 404;
        throw error;
      }

      if (entry.status === 'OUT') {
        const error = new Error('This car has already exited');
        error.statusCode = 409;
        throw error;
      }

      const exitDateTime = new Date();
      const { hoursParked, chargedAmount } = calculateBill(
        entry.entryDateTime,
        exitDateTime,
        entry.parking.feePerHour
      );

      const updatedEntry = await tx.carEntry.update({
        where: { id: entryId },
        data: {
          exitDateTime,
          chargedAmount,
          status: 'OUT',
        },
        include: {
          parking: true,
          user: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
        },
      });

      await tx.parking.update({
        where: { id: entry.parkingId },
        data: { availableSpaces: { increment: 1 } },
      });

      return { updatedEntry, hoursParked, chargedAmount };
    });

    return res.json({
      message: 'Car exit registered successfully',
      bill: {
        billNumber: `BILL-${result.updatedEntry.id.toString().padStart(6, '0')}`,
        plateNumber: result.updatedEntry.plateNumber,
        parkingName: result.updatedEntry.parking.parkingName,
        entryDateTime: result.updatedEntry.entryDateTime,
        exitDateTime: result.updatedEntry.exitDateTime,
        hoursParked: result.hoursParked,
        feePerHour: result.updatedEntry.parking.feePerHour,
        chargedAmount: result.chargedAmount,
      },
      data: result.updatedEntry,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    return next(error);
  }
}

async function getEntries(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const where = {};

    if (req.query.status) {
      where.status = req.query.status;
    }

    if (req.query.parkingId) {
      where.parkingId = Number(req.query.parkingId);
    }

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

module.exports = { registerEntry, registerExit, getEntries };
