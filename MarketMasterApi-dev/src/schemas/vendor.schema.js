const { z } = require('zod');

const setupShopSchema = z.object({
  body: z.object({
    marketId: z.string({
      required_error: 'Market selection is required',
    }),
    shopName: z.string({
      required_error: 'Shop Name is required',
    }).min(2, 'Shop Name must be at least 2 characters'),
    stallNumber: z.string().optional(),
    monthlyRent: z.union([z.string(), z.number()]).refine((val) => {
      const parsed = Number(val);
      return Number.isFinite(parsed) && parsed > 0;
    }, {
      message: 'A valid monthly rent amount is required',
    }),
  }),
});

module.exports = {
  setupShopSchema,
};
