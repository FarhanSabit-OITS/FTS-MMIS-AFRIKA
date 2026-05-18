const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const ticketController = require('../controllers/ticket.controller');
const { createTicketSchema, assignTicketSchema } = require('../schemas/ticket.schema');

router.use(authMiddleware);

router.post('/', validate(createTicketSchema), ticketController.createTicket);
router.get('/', ticketController.getTickets);
router.get('/:id', ticketController.getTicketById);
router.patch('/:id/status', ticketController.updateTicketStatus);
router.post('/:id/assign', validate(assignTicketSchema), ticketController.assignTicket);

module.exports = router;
