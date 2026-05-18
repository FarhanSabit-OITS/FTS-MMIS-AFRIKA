const prisma = require('../prisma');
const bcrypt = require('bcryptjs')
const crypto = require('crypto')


const gateCounterInclude = {
  admin: {
    include: {
      user: {
        include: {
          profile: true
        }
      }
    }
  },
  market: {
    select: {
      id: true,
      name: true,
      uniqueCode: true
    }
  }
};

const formatGateCounter = (gc) => ({
  id: gc.id,
  adminId: gc.adminId,
  userId: gc.admin?.user?.id,
  name:
    `${gc.admin?.user?.profile?.firstName || ''} ${gc.admin?.user?.profile?.lastName || ''}`.trim() ||
    gc.admin?.user?.email?.split('@')[0],
  email: gc.admin?.user?.email,
  phone:
    gc.admin?.user?.phone ||
    gc.admin?.user?.profile?.primaryPhone ||
    null,
  status: gc.admin?.user?.status,
  marketId: gc.marketId,
  marketName: gc.market?.name,
  marketCode: gc.market?.uniqueCode,
  assignedSection: gc.assignedSection || null,
  workingHours: gc.workingHours || null,
  permissions: gc.permissions || null,
  createdAt: gc.admin?.createdAt || null
});

const normalizeSortDirection = (value) => {
  const direction = String(value || 'desc').toLowerCase();
  return direction === 'asc' ? 'asc' : 'desc';
};

const buildOrderBy = (sortBy, sortOrder) => {
  const direction = normalizeSortDirection(sortOrder);

  switch (sortBy) {
    case 'name':
      return [
        { admin: { user: { profile: { firstName: direction } } } },
        { admin: { user: { profile: { lastName: direction } } } }
      ];
    case 'email':
      return { admin: { user: { email: direction } } };
    case 'status':
      return { admin: { user: { status: direction } } };
    case 'marketName':
      return { market: { name: direction } };
    case 'assignedSection':
      return { assignedSection: direction };
    case 'createdAt':
    default:
      return { admin: { createdAt: direction } };
  }
};

const buildWhere = ({ marketId, search, status } = {}) => {
  const normalizedSearch = String(search || '').trim();
  const normalizedStatus = String(status || '').trim().toUpperCase();
  const searchableStatuses = ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING', 'DELETED'];
  const statusFilter = searchableStatuses.includes(normalizedStatus) ? normalizedStatus : null;
  const searchStatus = normalizedSearch.toUpperCase();
  const searchConditions = [
    { admin: { user: { email: { contains: normalizedSearch, mode: 'insensitive' } } } },
    { admin: { user: { profile: { firstName: { contains: normalizedSearch, mode: 'insensitive' } } } } },
    { admin: { user: { profile: { lastName: { contains: normalizedSearch, mode: 'insensitive' } } } } },
    { admin: { user: { profile: { displayName: { contains: normalizedSearch, mode: 'insensitive' } } } } },
    ...(searchableStatuses.includes(searchStatus)
      ? [{ admin: { user: { status: searchStatus } } }]
      : [])
  ];

  return {
    role: 'GATE_COUNTER',
    ...(marketId ? { marketId } : {}),
    ...(statusFilter ? { admin: { user: { status: statusFilter } } } : {}),
    ...(normalizedStatus && !statusFilter ? { id: '__NO_MATCH__' } : {}),
    ...(normalizedSearch
      ? {
          OR: searchConditions
        }
      : {})
  };
};


/**
 * Get all gate counters
 * SuperAdmin: optionally filter by marketId
 * MarketMaster: always scoped to their marketId (enforced in controller)
 */
const getAll = async ({ marketId, search, status, sortBy, sortOrder } = {}) => {
  const where = buildWhere({ marketId, search, status });
  const orderBy = buildOrderBy(sortBy, sortOrder);

  const rows = await prisma.pseudoMarketAdmin.findMany({
    where,
    include: gateCounterInclude,
    orderBy
  });

  return {
    data: rows.map(formatGateCounter),
    total: rows.length
  };
};

/**
 * Get all gate counters for a specific market
 */
const getByMarketId = async (marketId, filters = {}) => {
  const marketExists = await prisma.market.findUnique({
    where: { id: marketId },
    select: { id: true }
  });

  if (!marketExists) {
    const error = new Error('Market not found');
    error.code = 'MARKET_NOT_FOUND';
    error.status = 404;
    throw error;
  }

  const rows = await prisma.pseudoMarketAdmin.findMany({
    where: buildWhere({ marketId, search: filters.search, status: filters.status }),
    include: gateCounterInclude,
    orderBy: buildOrderBy(filters.sortBy, filters.sortOrder)
  });

  return {
    data: rows.map(formatGateCounter),
    total: rows.length,
    marketId
  };
};

/**
 * Get a single gate counter by pseudoMarketAdmin id
 */
const getById = async (id) => {
  const gc = await prisma.pseudoMarketAdmin.findUnique({
    where: { id },
    include: gateCounterInclude
  });

  if (!gc || gc.role !== 'GATE_COUNTER') {
    const error = new Error('Gate counter not found');
    error.code = 'NOT_FOUND';
    error.status = 404;
    throw error;
  }

  return formatGateCounter(gc);
};

/**
 * Create a gate counter
 * Expects pre-validated and pre-hashed data from the service/controller
 */
const create = async ({
  email,
  phone,
  firstName,
  lastName,
  marketId,
  assignedSection,
  workingHours,
  permissions,
  roleId,
  createdByUserId
}) => {
  // Check market exists
  const market = await prisma.market.findUnique({
    where: { id: marketId },
    select: { id: true }
  });

  if (!market) {
    const error = new Error('Market not found');
    error.code = 'MARKET_NOT_FOUND';
    error.status = 404;
    throw error;
  }

  // Check email uniqueness
  const emailTaken = await prisma.user.findFirst({
    where: { email, status: 'ACTIVE' },
    select: { id: true }
  });

  if (emailTaken) {
    const error = new Error('Email already in use');
    error.code = 'EMAIL_TAKEN';
    error.status = 409;
    throw error;
  }
  const tempPassword = crypto.randomBytes(32).toString('hex');
  const passwordHash = await bcrypt.hash(tempPassword, 10);
  const result = await prisma.$transaction(async (tx) => {
    // 1. Create User + Profile
    const user = await tx.user.create({
      data: {
        email,
        passwordHash,
        phone: phone || null,
        status: 'PENDING',
        emailVerified: false,
        profile: {
          create: {
            firstName,
            lastName,
            primaryPhone: phone || '',
            primaryEmail: email
          }
        }
      }
    });

    // 2. Create Admin
    const admin = await tx.admin.create({
      data: {
        userId: user.id,
        adminLevel: 'PSEUDO_MARKET_ADMIN'
      }
    });

    // 3. Assign role — after admin exists so assignedById can be set
    await tx.userRole.create({
      data: {
        userId: user.id,
        roleId,
        assignedById: admin.id
      }
    });

    // 4. Create PseudoMarketAdmin
    const pseudo = await tx.pseudoMarketAdmin.create({
      data: {
        adminId: admin.id,
        marketId,
        role: 'GATE_COUNTER',
        assignedSection: assignedSection || null,
        workingHours: workingHours || null,
        permissions: permissions || null
      },
      include: gateCounterInclude
    });

    return pseudo;
  }, { timeout: 15000 });

  return formatGateCounter(result);
};

/**
 * Update a gate counter
 * Only updates profile, user phone, and pseudo admin fields
 */
const update = async (id, { name, phone, assignedSection, workingHours, permissions }) => {
  const gc = await prisma.pseudoMarketAdmin.findUnique({
    where: { id },
    include: {
      admin: {
        include: { user: true }
      }
    }
  });

  if (!gc || gc.role !== 'GATE_COUNTER') {
    const error = new Error('Gate counter not found');
    error.code = 'NOT_FOUND';
    error.status = 404;
    throw error;
  }

  const userId = gc.admin.user.id;
  const profileId = gc.admin.user.id; // profile is 1:1 on userId

  await prisma.$transaction(async (tx) => {
    // Update profile name if provided
    if (name) {
      const parts = name.trim().split(' ');
      const firstName = parts[0];
      const lastName = parts.slice(1).join(' ') || '';

      await tx.userProfile.update({
        where: { userId: profileId },
        data: { firstName, lastName }
      });
    }

    // Update phone on both user and profile if provided
    if (phone !== undefined) {
      await tx.user.update({
        where: { id: userId },
        data: { phone }
      });

      await tx.userProfile.update({
        where: { userId: profileId },
        data: { primaryPhone: phone }
      });
    }

    // Update pseudo admin fields
    const pseudoUpdates = {};
    if (assignedSection !== undefined) pseudoUpdates.assignedSection = assignedSection;
    if (workingHours !== undefined) pseudoUpdates.workingHours = workingHours;
    if (permissions !== undefined) pseudoUpdates.permissions = permissions;

    if (Object.keys(pseudoUpdates).length > 0) {
      await tx.pseudoMarketAdmin.update({
        where: { id },
        data: pseudoUpdates
      });
    }
  });

  // Return fresh record
  return getById(id);
};

/**
 * Soft delete — marks user as DELETED, does not remove DB rows
 */
const remove = async (id) => {
  const gc = await prisma.pseudoMarketAdmin.findUnique({
    where: { id },
    include: {
      admin: {
        include: { user: true }
      }
    }
  });

  if (!gc || gc.role !== 'GATE_COUNTER') {
    const error = new Error('Gate counter not found');
    error.code = 'NOT_FOUND';
    error.status = 404;
    throw error;
  }

  const userId = gc.admin.user.id;
  const adminId = gc.adminId;

  await prisma.$transaction(async (tx) => {
    // Unassign from any gates first
    await tx.marketGate.updateMany({
      where: { assignedCounterId: id },
      data: { assignedCounterId: null }
    });

    // Delete in order: child → parent
    await tx.pseudoMarketAdmin.delete({ where: { id } });
    await tx.admin.delete({ where: { id: adminId } });
    await tx.user.delete({ where: { id: userId } });
  });

  return null;
};
const getStats = async ({ roleName, userMarketId }) => {
  const where = { role: 'GATE_COUNTER' };

  if (roleName === 'MarketMaster') {
    where.marketId = userMarketId;
  }

  // All gate counters in scope
  const gateCounters = await prisma.pseudoMarketAdmin.findMany({
    where,
    include: {
      admin: {
        include: {
          user: {
            select: { status: true }
          }
        }
      }
    }
  });

  // Markets in scope
  const totalMarketsInScope = roleName === 'MarketMaster'
    ? 1
    : await prisma.market.count({ where: { status: 'ACTIVE' } });

  // Unique markets that have a gate counter
  const assignedMarketIds = [...new Set(gateCounters.map((gc) => gc.marketId))];

  const totalAssigned = gateCounters.length;
  const activeCount = gateCounters.filter((gc) => gc.admin?.user?.status === 'ACTIVE').length;
  const suspendedCount = gateCounters.filter((gc) => gc.admin?.user?.status === 'SUSPENDED').length;
  const unassignedMarkets = totalMarketsInScope - assignedMarketIds.length;

  return {
    totalAssigned,
    totalMarkets: assignedMarketIds.length,
    activeCount,
    suspendedCount,
    unassignedMarkets: unassignedMarkets < 0 ? 0 : unassignedMarkets
  };
};

// ─── Exports ──────────────────────────────────────────────────────────────────

module.exports = {
  getAll,
  getByMarketId,
  getById,
  create,
  update,
  remove,
  getStats
};
