const prisma = require('@parking/database');
const { getPagination, buildPaginationMeta } = require('@parking/shared');
const parkingClient = require('../clients/parking.client');
const authClient = require('../clients/auth.client');

function calculateBill(entryDateTime, exitDateTime, feePerHour) {
  const millisecondsParked = exitDateTime.getTime() - entryDateTime.getTime();
  const hoursParked = Math.max(Math.ceil(millisecondsParked / (1000 * 60 * 60)), 1);
  const chargedAmount = hoursParked * feePerHour;
  return { hoursParked, chargedAmount };
}

const entryInclude = {
  parking: true,
  user: {
    select: { id: true, firstName: true, lastName: true, email: true },
  },
};

async function registerEntry(req, res, next) {
  try {
    const { plateNumber, parkingId } = req.body;
    const userId = req.body.userId || req.user.id;

    await parkingClient.getParking(Number(parkingId));

    const openEntry = await prisma.carEntry.findFirst({
      where: {
        plateNumber,
        parkingId: Number(parkingId),
        status: 'IN',
      },
    });

    if (openEntry) {
      return res.status(409).json({ message: 'This car is already registered as parked here' });
    }

    await authClient.getUser(Number(userId));
    await parkingClient.reserveSpace(Number(parkingId));

    const entry = await prisma.carEntry.create({
      data: {
        plateNumber,
        parkingId: Number(parkingId),
        userId: Number(userId),
      },
      include: entryInclude,
    });

    return res.status(201).json({
      message: 'Car entry registered successfully',
      ticket: {
        ticketNumber: `TCK-${entry.id.toString().padStart(6, '0')}`,
        plateNumber: entry.plateNumber,
        parkingCode: entry.parking.code,
        parkingName: entry.parking.parkingName,
        entryDateTime: entry.entryDateTime,
        feePerHour: entry.parking.feePerHour,
      },
      data: entry,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ message: 'Parking or user not found' });
    }
    if (error.response?.status === 400) {
      return res.status(400).json({ message: error.response.data.message });
    }
    return next(error);
  }
}

async function registerExit(req, res, next) {
  try {
    const entryId = Number(req.params.id);
    const entry = await prisma.carEntry.findUnique({
      where: { id: entryId },
      include: { parking: true },
    });

    if (!entry) {
      return res.status(404).json({ message: 'Car entry not found' });
    }

    if (entry.status === 'OUT') {
      return res.status(409).json({ message: 'This car has already exited' });
    }

    const exitDateTime = new Date();
    const { hoursParked, chargedAmount } = calculateBill(
      entry.entryDateTime,
      exitDateTime,
      entry.parking.feePerHour
    );

    const updatedEntry = await prisma.carEntry.update({
      where: { id: entryId },
      data: { exitDateTime, chargedAmount, status: 'OUT' },
      include: entryInclude,
    });

    await parkingClient.releaseSpace(entry.parkingId);

    return res.json({
      message: 'Car exit registered successfully',
      bill: {
        billNumber: `BILL-${updatedEntry.id.toString().padStart(6, '0')}`,
        plateNumber: updatedEntry.plateNumber,
        parkingName: updatedEntry.parking.parkingName,
        entryDateTime: updatedEntry.entryDateTime,
        exitDateTime: updatedEntry.exitDateTime,
        hoursParked,
        feePerHour: updatedEntry.parking.feePerHour,
        chargedAmount,
      },
      data: updatedEntry,
    });
  } catch (error) {
    return next(error);
  }
}

async function getEntries(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const where = {};

    if (req.query.status) where.status = req.query.status;
    if (req.query.parkingId) where.parkingId = Number(req.query.parkingId);

    const [entries, total] = await Promise.all([
      prisma.carEntry.findMany({
        where,
        skip,
        take: limit,
        orderBy: { entryDateTime: 'desc' },
        include: entryInclude,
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

function getDateRange(query, fieldName) {
  const where = {};

  if (query.startDate || query.endDate) {
    where[fieldName] = {};
  }

  if (query.startDate) {
    const start = new Date(query.startDate);
    start.setHours(0, 0, 0, 0);
    where[fieldName].gte = start;
  }

  if (query.endDate) {
    const end = new Date(query.endDate);
    end.setHours(23, 59, 59, 999);
    where[fieldName].lte = end;
  }

  return where;
}

async function queryEntriesInternal(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const where = {};

    if (req.query.status) where.status = req.query.status;
    if (req.query.parkingId) where.parkingId = Number(req.query.parkingId);
    Object.assign(where, getDateRange(req.query, req.query.dateField || 'entryDateTime'));

    const [entries, total, aggregate] = await Promise.all([
      prisma.carEntry.findMany({
        where,
        skip,
        take: limit,
        orderBy: { entryDateTime: 'desc' },
        include: entryInclude,
      }),
      prisma.carEntry.count({ where }),
      req.query.sumCharged === 'true'
        ? prisma.carEntry.aggregate({ where, _sum: { chargedAmount: true } })
        : Promise.resolve(null),
    ]);

    return res.json({
      data: entries,
      totalAmountCollected: aggregate?._sum.chargedAmount || 0,
      meta: buildPaginationMeta(total, page, limit),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { registerEntry, registerExit, getEntries, queryEntriesInternal };
