const { z } = require("zod");

const emptyStringToUndefined = (value) =>
  value == null || (typeof value === "string" && value.trim() === "")
    ? undefined
    : value;

const optionalTrimmedString = (max) =>
  z.preprocess(
    emptyStringToUndefined,
    z.string().trim().min(1).max(max).optional()
  );

const optionalBoolean = z.preprocess((value) => {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return value.toLowerCase() === "true";
  return value;
}, z.boolean().optional());

const optionalDate = z.preprocess(
  emptyStringToUndefined,
  z.string().datetime("Invalid date").optional()
);

const VehicleType = Object.freeze({
  TRUCK: "Truck",
  VAN: "Van",
  PICKUP: "Pickup",
  CAR: "Car",
  MOTORCYCLE: "Motorcycle",
});

const vehicleTypeSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : value),
  z.enum(Object.values(VehicleType))
);

const GateType = Object.freeze({
  ENTRY: "ENTRY",
  EXIT: "EXIT",
  ENTRY_EXIT: "ENTRY_EXIT",
  EMERGENCY: "EMERGENCY",
  SERVICE: "SERVICE",
});

const AccessType = Object.freeze({
  ALL: "ALL",
  PUBLIC: "PUBLIC",
  RESTRICTED: "RESTRICTED",
  STAFF_ONLY: "STAFF_ONLY",
  VIP: "VIP",
  MEMBERS_ONLY: "MEMBERS_ONLY",
});

const enumString = (values) =>
  z.preprocess(
    (value) => (typeof value === "string" ? value.trim().toUpperCase() : value),
    z.enum(values)
  );

const optionalEnumString = (values) =>
  z.preprocess(
    emptyStringToUndefined,
    enumString(values).optional()
  );

const optionalGateTypeSchema = optionalEnumString(Object.values(GateType));
const optionalAccessTypeSchema = optionalEnumString(Object.values(AccessType));

const paginationNumber = (fallback) =>
  z.preprocess(
    emptyStringToUndefined,
    z.coerce.number().int().positive().optional().default(fallback)
  );

const gateFields = {
  marketId: z.string().trim().min(1, "marketId is required"),
  gateNumber: z.string().trim().min(1, "gateNumber is required").max(20),
  gateName: optionalTrimmedString(100),
  gateType: optionalGateTypeSchema,
  location: optionalTrimmedString(200),
  accessType: optionalAccessTypeSchema,
  allowedVehicleTypes: z.array(vehicleTypeSchema).optional(),
  hasScanner: z.boolean().optional(),
  hasCamera: z.boolean().optional(),
  hasSecurityCheck: z.boolean().optional(),
  isOperational: z.boolean().optional(),
  operatingHours: z.any().optional(),
  assignedStaffId: optionalTrimmedString(100),
  assignedCounterId: optionalTrimmedString(100),
  status: optionalTrimmedString(50),
  lastMaintenance: optionalDate,
};

const createMarketGateSchema = z.object(gateFields);

const updateMarketGateSchema = z
  .object({
    ...gateFields,
    marketId: optionalTrimmedString(100),
    gateNumber: optionalTrimmedString(20),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

const getMarketGatesQuerySchema = z.object({
  page: paginationNumber(1),
  limit: paginationNumber(10),
  search: optionalTrimmedString(100),
  marketId: optionalTrimmedString(100),
  gateType: optionalGateTypeSchema,
  accessType: optionalAccessTypeSchema,
  status: optionalTrimmedString(50),
  isOperational: optionalBoolean,
  includeDeleted: optionalBoolean,
});

module.exports = {
  VehicleType,
  GateType,
  AccessType,
  createMarketGateSchema,
  updateMarketGateSchema,
  getMarketGatesQuerySchema,
};
