const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const aiController = require('../controllers/ai.controller');
const { chatSchema, summarizeTicketSchema } = require('../schemas/ticket.schema');

router.use(authMiddleware);

router.post('/chat', validate(chatSchema), aiController.chat);
router.post('/summarize', validate(summarizeTicketSchema), aiController.summarize);

module.exports = router;
