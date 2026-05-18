const { z } = require('zod');

const createTicketSchema = z.object({
  body: z.object({
    title: z.string({
      required_error: 'Title is required',
    }).min(1, 'Title cannot be empty'),
    description: z.string().optional(),
    context: z.enum(['SUPPORT', 'COMPLAINT', 'ASSET', 'SUPPLY']).default('SUPPORT'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
    marketId: z.string().optional(),
    attachmentUrl: z.string().optional(),
    assetType: z.string().optional(),
  }),
});

const assignTicketSchema = z.object({
  body: z.object({
    assignedTo: z.string({
      required_error: 'Assignee is required',
    }).min(1, 'Assignee cannot be empty'),
  }),
});

const summarizeTicketSchema = z.object({
  body: z.object({
    text: z.string({
      required_error: 'Text to summarize is required',
    }).min(1, 'Text cannot be empty'),
  }),
});

const chatSchema = z.object({
  body: z.object({
    message: z.string({
      required_error: 'Message is required',
    }).min(1, 'Message cannot be empty'),
  }),
});

module.exports = {
  createTicketSchema,
  assignTicketSchema,
  summarizeTicketSchema,
  chatSchema,
};
