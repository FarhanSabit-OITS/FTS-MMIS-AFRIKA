const crypto = require('crypto');
const prisma = require('../prisma');
const gateCounterRepo = require('../repositories/gate-counter-staff.repository');
const { sendVerificationEmail } = require('./email.service');

const GATE_COUNTER_INVITE_PURPOSE = 'GATE_COUNTER_EMAIL_VERIFY_AND_SET_PASSWORD';

const getGateCounters = async ({
  roleName,
  userMarketId,
  filterMarketId,
  search,
  status,
  sortBy,
  sortOrder
}) => {
  const filters = {
    search,
    status,
    sortBy,
    sortOrder
  };

  if (roleName === 'MarketMaster') {
    return gateCounterRepo.getByMarketId(userMarketId, filters);
  }

  return gateCounterRepo.getAll({ marketId: filterMarketId || null, ...filters });
};

const createGateCounter = async ({
  name,
  email,
  phone,
  marketId,
  assignedSection,
  workingHours,
  permissions,
  actingUserId
}) => {
  const gcRole = await prisma.role.findUnique({ where: { name: 'GateCounter' } });
  if (!gcRole) {
    const error = new Error('GateCounter role not found in system. Contact a system administrator.');
    error.code = 'ROLE_NOT_FOUND';
    error.status = 500;
    throw error;
  }

  const firstName = name.trim().split(' ')[0];
  const lastName = name.trim().split(' ').slice(1).join(' ') || '';

  const gateCounter = await gateCounterRepo.create({
    email,
    phone,
    firstName,
    lastName,
    marketId,
    assignedSection,
    workingHours,
    permissions,
    roleId: gcRole.id,
    createdByUserId: actingUserId
  });

  // Create invitation — non-fatal if it fails
  let invitationId = null;
  let warning = null;

  try {
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

    await prisma.invitation.updateMany({
      where: {
        email,
        status: 'PENDING',
        metadata: {
          path: ['purpose'],
          equals: GATE_COUNTER_INVITE_PURPOSE
        }
      },
      data: { status: 'REVOKED' }
    });

    const invitation = await prisma.invitation.create({
      data: {
        email,
        invitationType: 'ADMIN_ONBOARDING',
        token,
        status: 'PENDING',
        expiresAt,
        marketScopeId: marketId,
        sentByUserId: actingUserId,
        metadata: {
          purpose: GATE_COUNTER_INVITE_PURPOSE,
          firstName,
          lastName,
          gateCounterId: gateCounter.id,
          userId: gateCounter.userId,
          marketId,
          assignedSection: assignedSection || null
        }
      }
    });

    invitationId = invitation.id;

    const frontendBase = process.env.FRONTEND_URL || 'http://localhost:3000';
    const verifyUrl = `${frontendBase}/?tokenType=gate-counter-password-setup&token=${encodeURIComponent(token)}`;
    await sendVerificationEmail(email, verifyUrl, {
      name: [firstName, lastName].filter(Boolean).join(' ') || 'Gate Counter'
    });

  } catch (inviteErr) {
    console.error('Invitation creation failed (non-fatal):', inviteErr);
    warning = 'Staff account created but invitation email could not be sent.';
  }

  return { ...gateCounter, invitationId, ...(warning ? { warning } : {}) };
};

const updateGateCounter = async ({ id, updates, roleName, userMarketId }) => {
  const existing = await gateCounterRepo.getById(id);

  if (roleName === 'MarketMaster' && existing.marketId !== userMarketId) {
    const error = new Error('Unauthorized');
    error.code = 'FORBIDDEN';
    error.status = 403;
    throw error;
  }

  return gateCounterRepo.update(id, updates);
};

const deleteGateCounter = async ({ id, roleName, userMarketId }) => {
  const existing = await gateCounterRepo.getById(id);

  if (roleName === 'MarketMaster' && existing.marketId !== userMarketId) {
    const error = new Error('Unauthorized');
    error.code = 'FORBIDDEN';
    error.status = 403;
    throw error;
  }

  await gateCounterRepo.remove(id);
};

const getStats = async ({ roleName, userMarketId }) => {
  if (roleName === 'MarketMaster' && !userMarketId) {
    const error = new Error('Market identification failed for this manager.');
    error.code = 'MARKET_NOT_RESOLVED';
    error.status = 400;
    throw error;
  }

  return gateCounterRepo.getStats({ roleName, userMarketId });
};

module.exports = {
  getGateCounters,
  createGateCounter,
  updateGateCounter,
  deleteGateCounter,
  getStats
};
