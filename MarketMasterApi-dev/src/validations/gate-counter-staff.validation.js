const { z } = require('zod');

const nameSchema = z
  .string({ required_error: 'Name is required' })
  .min(2, 'Name must be at least 2 characters')
  .max(150, 'Name must not exceed 150 characters')
  .trim();

const emailSchema = z
  .string({ required_error: 'Email is required' })
  .email('Invalid email format')
  .max(255, 'Email must not exceed 255 characters')
  .trim()
  .toLowerCase();

const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^\+?[0-9]{7,15}$/,
    'Phone must be 7–15 digits, optionally starting with +'
  )
  .optional();

const passwordSchema = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(64, 'Password must not exceed 64 characters');

const uuidSchema = z
  .string({ required_error: 'Market ID is required' })
  .uuid('Must be a valid UUID');

const workingHoursSchema = z
  .object({
    start: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'start must be in HH:MM format'),
    end: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'end must be in HH:MM format'),
    days: z
      .array(
        z.enum([
          'MONDAY',
          'TUESDAY',
          'WEDNESDAY',
          'THURSDAY',
          'FRIDAY',
          'SATURDAY',
          'SUNDAY'
        ])
      )
      .min(1, 'At least one working day is required')
  })
  .optional();

const permissionsSchema = z
  .record(z.string(), z.boolean())
  .optional();

// ─── Create Gate Counter ──────────────────────────────────────────────────────

const createGateCounterSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  // SuperAdmin must supply marketId; MarketMaster's is injected from req.user
  // so we make it optional here and enforce it in the controller
  marketId: uuidSchema.optional(),

  assignedSection: z
    .string()
    .max(100, 'Assigned section must not exceed 100 characters')
    .trim()
    .optional(),

  workingHours: workingHoursSchema,
  permissions: permissionsSchema
});

// ─── Update Gate Counter ──────────────────────────────────────────────────────

const updateGateCounterSchema = z
  .object({
    name: nameSchema.optional(),
    phone: phoneSchema,

    assignedSection: z
      .string()
      .max(100, 'Assigned section must not exceed 100 characters')
      .trim()
      .optional(),

    workingHours: workingHoursSchema,
    permissions: permissionsSchema
  })
  .refine(
    (data) => Object.keys(data).some((key) => data[key] !== undefined),
    { message: 'At least one field must be provided to update' }
  );

// ─── Exports ──────────────────────────────────────────────────────────────────

module.exports = {
  createGateCounterSchema,
  updateGateCounterSchema
};