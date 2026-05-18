const { ApiResponse, PaginationResponse, asyncHandler } = require('../utils');
const gateCounterService = require('../services/gateCounter.service');

exports.getGateCounters = asyncHandler(async (req, res) => {
  const { roleName, marketId: userMarketId } = req.user;
  const {
    marketId: filterMarketId = null,
    search = null,
    status = null,
    sortBy = 'createdAt',
    sortOrder,
    order
  } = req.query;

  
  if (roleName === 'MarketMaster' && !userMarketId) {
    return res.status(400).json(
      new ApiResponse({
        statusCode: 400,
        success: false,
        message: 'Market identification failed for this manager.'
      })
    );
  }

  const result = await gateCounterService.getGateCounters({
    roleName,
    userMarketId,
    filterMarketId,
    search,
    status,
    sortBy,
    sortOrder: sortOrder || order
  });

  return res.status(200).json(
    new ApiResponse({
      message: 'Gate counters retrieved successfully',
      data: result.data,
      pagination: new PaginationResponse(result.total, 1, result.total || 1)
    })
  );
});


exports.createGateCounter = asyncHandler(async (req, res) => {
  const { roleName, marketId: userMarketId, id: actingUserId } = req.user;
  console.log(req.user)

  if (roleName !== 'MarketMaster' && roleName !== 'SuperAdmin') {
    return res.status(403).json(
      new ApiResponse({ statusCode: 403, success: false, message: 'Unauthorized' })
    );
  }

  const { name, email, phone, assignedSection, workingHours, permissions } = req.body;
  const marketId = roleName === 'MarketMaster' ? userMarketId : req.body.marketId;

  if (!marketId) {
    return res.status(400).json(
      new ApiResponse({ statusCode: 400, success: false, message: 'Market ID is required' })
    );
  }

  const result = await gateCounterService.createGateCounter({
    name,
    email,
    phone,
    marketId,
    assignedSection,
    workingHours,
    permissions,
    actingUserId
  });

  return res.status(201).json(
    new ApiResponse({
      statusCode: 201,
      message: 'Gate counter created successfully',
      data: result
    })
  );
});



exports.updateGateCounter = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { roleName, marketId: userMarketId } = req.user;

  if (roleName !== 'MarketMaster' && roleName !== 'SuperAdmin') {
    return res.status(403).json(
      new ApiResponse({ statusCode: 403, success: false, message: 'Unauthorized' })
    );
  }

  const updated = await gateCounterService.updateGateCounter({
    id,
    updates: req.body,
    roleName,
    userMarketId
  });

  return res.status(200).json(
    new ApiResponse({
      message: 'Gate counter updated successfully',
      data: updated
    })
  );
});


exports.deleteGateCounter = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { roleName, marketId: userMarketId } = req.user;

  if (roleName !== 'MarketMaster' && roleName !== 'SuperAdmin') {
    return res.status(403).json(
      new ApiResponse({ statusCode: 403, success: false, message: 'Unauthorized' })
    );
  }

  await gateCounterService.deleteGateCounter({ id, roleName, userMarketId });

  return res.status(200).json(
    new ApiResponse({ message: 'Gate counter removed successfully' })
  );
});

exports.getStats = asyncHandler(async (req, res) => {
  const { roleName, marketId: userMarketId } = req.user;

  const stats = await gateCounterService.getStats({ roleName, userMarketId });

  return res.status(200).json(
    new ApiResponse({
      message: 'Gate counter stats retrieved successfully',
      data: stats
    })
  );
});
