const { z } = require("zod");

const emptyStringToUndefined = (value) =>
  value == null || (typeof value === "string" && value.trim() === "")
    ? undefined
    : value;

const optionalTrimmedString = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().min(1).optional()
);

const optionalNameString = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().min(1).max(100).optional()
);

const optionalPositiveInt = z.preprocess(
  emptyStringToUndefined,
  z.coerce.number().int().positive().optional()
);

const optionalPositiveNumber = z.preprocess(
  emptyStringToUndefined,
  z.coerce.number().positive().optional()
);

const passwordSchema = z
  .string()
  .min(8, "Password must be between 8 and 64 characters")
  .max(64, "Password must be between 8 and 64 characters");

const SupplierType = Object.freeze({
  WHOLESALER: "WHOLESALER",
  DISTRIBUTOR: "DISTRIBUTOR",
  MANUFACTURER: "MANUFACTURER",
  IMPORTER: "IMPORTER",
  LOCAL_PRODUCER: "LOCAL_PRODUCER",
});

const supplierTypeSchema = z.preprocess(
  (value) => {
    if (value == null) return undefined;
    if (typeof value !== "string") return value;

    const trimmed = value.trim();
    return trimmed ? trimmed.toUpperCase() : undefined;
  },
  z.enum(Object.values(SupplierType)).optional()
);

const withFullName = (data) => {
  const first = data.firstName ?? "";
  const last = data.lastName ?? "";
  const name = data.name || `${first} ${last}`.trim();
  return {
    ...data,
    ...(name ? { name } : {}),
  };
};

const baseRegisterFields = {
  firstName: optionalNameString,
  lastName: optionalNameString,
  name: optionalNameString,
  email: z.string().trim().toLowerCase().email("Invalid email format"),
  password: passwordSchema,
  businessName: optionalTrimmedString,
  marketId: optionalTrimmedString,
  supplierType: supplierTypeSchema,
  licenseNumber: optionalTrimmedString,
  taxId: optionalTrimmedString,
  warehouseAddress: optionalTrimmedString,
  deliveryRadius: optionalPositiveInt,
  minimumOrder: optionalPositiveNumber,
  paymentTerms: optionalTrimmedString,
};

const registerSchema = z
  .object({
    ...baseRegisterFields,
    role: optionalTrimmedString,
  })
  .superRefine((data, ctx) => {
    if (["Vendor", "Supplier"].includes(data.role) && !data.marketId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["marketId"],
        message: "Market selection is mandatory for Vendors and Suppliers",
      });
    }
  })
  .transform(withFullName);

const { firstName, lastName, ...supplierRegisterFields } = baseRegisterFields;

const registerSupplierSchema = z
  .object({
    ...supplierRegisterFields,
    name: z.string().trim().min(1, "name is required").max(100),
    businessName: z.string().trim().min(1, "businessName is required"),
    marketId: z.string().trim().min(1, "marketId is required"),
  })
  .transform((data) => ({
    ...withFullName(data),
    role: "Supplier",
  }));

module.exports = {
  SupplierType,
  registerSchema,
  registerSupplierSchema,
};
