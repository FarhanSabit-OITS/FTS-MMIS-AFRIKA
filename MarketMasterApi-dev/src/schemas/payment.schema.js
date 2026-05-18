const { z } = require('zod');

const processTaxPaymentSchema = z.object({
  body: z.object({
    vendorId: z.string({
      required_error: 'Vendor ID is required',
    }),
    amount: z.union([z.string(), z.number()]).refine((val) => {
      const parsed = Number(val);
      return Number.isFinite(parsed) && parsed > 0;
    }, {
      message: 'A valid amount is required',
    }),
    taxType: z.string({
      required_error: 'Tax Type is required',
    }),
    method: z.string({
      required_error: 'Payment Method is required',
    }),
    phoneNumber: z.string().optional(),
  }),
});

module.exports = {
  processTaxPaymentSchema,
};
