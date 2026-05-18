const prisma = require("../prisma");
const { PaginationResponse } = require("../utils");

const DEFAULT_VEHICLE_TYPES = ["Truck", "Van", "Pickup", "Car", "Motorcycle"];

const gateInclude = {
  market: {
    select: {
      id: true,
      name: true,
      uniqueCode: true,
      address: true,
      status: true,
    },
  },
  assignedStaff: {
    include: {
      admin: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                },
              },
            },
          },
        },
      },
    },
  },
  assignedCounter: {
    include: {
      admin: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                },
              },
            },
          },
        },
      },
    },
  },
  createdBy: {
    select: {
      id: true,
      email: true,
    },
  },
  _count: {
    select: {
      gateEntries: true,
      gateOperations: true,
      scannerDevices: true,
      marketTokens: true,
    },
  },
};

const compactObject = (value) =>
  Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined));

const toDate = (value) => (value ? new Date(value) : null);

const buildUniqueCode = (marketId, gateNumber) =>
  `GATE-${marketId.slice(0, 8).toUpperCase()}-${String(gateNumber).toUpperCase()}`;

const prepareCreateData = (input, createdById) => ({
  marketId: input.marketId,
  uniqueCode: buildUniqueCode(input.marketId, input.gateNumber),
  gateNumber: input.gateNumber,
  gateName: input.gateName || null,
  gateType: input.gateType || "ENTRY",
  location: input.location || null,
  accessType: input.accessType || "ALL",
  allowedVehicleTypes: input.allowedVehicleTypes || DEFAULT_VEHICLE_TYPES,
  hasScanner: input.hasScanner ?? false,
  hasCamera: input.hasCamera ?? false,
  hasSecurityCheck: input.hasSecurityCheck ?? false,
  isOperational: input.isOperational ?? true,
  operatingHours: input.operatingHours,
  assignedStaffId: input.assignedStaffId || null,
  assignedCounterId: input.assignedCounterId || null,
  status: input.status || "ACTIVE",
  lastMaintenance: toDate(input.lastMaintenance),
  createdById,
});

const prepareUpdateData = (input) =>
  compactObject({
    marketId: input.marketId,
    gateNumber: input.gateNumber,
    gateName: input.gateName,
    gateType: input.gateType,
    location: input.location,
    accessType: input.accessType,
    allowedVehicleTypes: input.allowedVehicleTypes,
    hasScanner: input.hasScanner,
    hasCamera: input.hasCamera,
    hasSecurityCheck: input.hasSecurityCheck,
    isOperational: input.isOperational,
    operatingHours: input.operatingHours,
    assignedStaffId: input.assignedStaffId,
    assignedCounterId: input.assignedCounterId,
    status: input.status,
    lastMaintenance: input.lastMaintenance === undefined ? undefined : toDate(input.lastMaintenance),
  });

async function create(input, createdById) {
  return prisma.marketGate.create({
    data: prepareCreateData(input, createdById),
    include: gateInclude,
  });
}

async function findMany({
  page = 1,
  limit = 10,
  search,
  marketId,
  gateType,
  accessType,
  status,
  isOperational,
  includeDeleted,
}) {
  const numericPage = Number(page);
  const numericLimit = Number(limit);
  const where = {
    ...(marketId && { marketId }),
    ...(gateType && { gateType }),
    ...(accessType && { accessType }),
    ...(status && { status }),
    ...(isOperational !== undefined && { isOperational }),
    ...(!includeDeleted && !status && { status: { not: "DELETED" } }),
    ...(search && {
      OR: [
        { uniqueCode: { contains: search, mode: "insensitive" } },
        { gateNumber: { contains: search, mode: "insensitive" } },
        { gateName: { contains: search, mode: "insensitive" } },
        { location: { contains: search, mode: "insensitive" } },
      ],
    }),
  };

  const [gates, total] = await Promise.all([
    prisma.marketGate.findMany({
      where,
      skip: (numericPage - 1) * numericLimit,
      take: numericLimit,
      orderBy: { createdAt: "desc" },
      include: gateInclude,
    }),
    prisma.marketGate.count({ where }),
  ]);

  return {
    gates,
    pagination: new PaginationResponse(total, numericPage, numericLimit),
  };
}

async function findById(id) {
  return prisma.marketGate.findUnique({
    where: { id },
    include: gateInclude,
  });
}

async function findByMarketId(marketId) {
  return prisma.marketGate.findMany({
    where: {
      marketId,
      status: { not: "DELETED" },
    },
    orderBy: { createdAt: "desc" },
    include: gateInclude,
  });
}

async function update(id, input) {
  return prisma.marketGate.update({
    where: { id },
    data: prepareUpdateData(input),
    include: gateInclude,
  });
}

async function remove(id) {
  return prisma.marketGate.update({
    where: { id },
    data: {
      status: "DELETED",
      isOperational: false,
    },
    include: gateInclude,
  });
}

module.exports = {
  create,
  findMany,
  findById,
  findByMarketId,
  update,
  remove,
};
