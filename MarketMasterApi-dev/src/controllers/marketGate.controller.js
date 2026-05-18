const { NotFoundError, BadRequestError } = require("../errors/app.errors");
const marketGateService = require("../services/marketGate.service");
const { asyncHandler, ApiResponse } = require("../utils");

const create = asyncHandler(async (req, res) => {
  const createdById = req.user?.userId || req.user?.id;

  if (!createdById) {
    throw new BadRequestError("createdById is required");
  }

  const gate = await marketGateService.createGate(req.validated, createdById);

  return res.status(201).json(
    new ApiResponse({
      statusCode: 201,
      success: true,
      message: "Market gate created successfully",
      data: gate,
    })
  );
});

const getAll = asyncHandler(async (req, res) => {
  const result = await marketGateService.getGates(req.validated || req.query);

  return res.status(200).json(
    new ApiResponse({
      statusCode: 200,
      success: true,
      message: "Market gates fetched successfully",
      data: result.gates,
      pagination: result.pagination,
    })
  );
});

const getById = asyncHandler(async (req, res) => {
  const gate = await marketGateService.getGateById(req.params.id);

  if (!gate || gate.status === "DELETED") {
    throw new NotFoundError("Market gate not found");
  }

  return res.status(200).json(
    new ApiResponse({
      statusCode: 200,
      success: true,
      message: "Market gate fetched successfully",
      data: gate,
    })
  );
});

const getByMarketId = asyncHandler(async (req, res) => {
  const gates = await marketGateService.getGatesByMarketId(req.params.marketId);

  return res.status(200).json(
    new ApiResponse({
      statusCode: 200,
      success: true,
      message: "Market gates fetched successfully",
      data: gates,
    })
  );
});

const update = asyncHandler(async (req, res) => {
  const existingGate = await marketGateService.getGateById(req.params.id);

  if (!existingGate || existingGate.status === "DELETED") {
    throw new NotFoundError("Market gate not found");
  }

  const gate = await marketGateService.updateGate(req.params.id, req.validated);

  return res.status(200).json(
    new ApiResponse({
      statusCode: 200,
      success: true,
      message: "Market gate updated successfully",
      data: gate,
    })
  );
});

const remove = asyncHandler(async (req, res) => {
  const existingGate = await marketGateService.getGateById(req.params.id);

  if (!existingGate || existingGate.status === "DELETED") {
    throw new NotFoundError("Market gate not found");
  }

  await marketGateService.deleteGate(req.params.id);

  return res.status(200).json(
    new ApiResponse({
      statusCode: 200,
      success: true,
      message: "Market gate deleted successfully",
    })
  );
});

module.exports = {
  create,
  getAll,
  getById,
  getByMarketId,
  update,
  remove,
};
