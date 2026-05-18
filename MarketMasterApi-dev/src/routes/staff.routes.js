const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staff.controller');
const { requireRoles } = require('../middleware/rbac.middleware');
const { RoleName } = require('../constants/role.constant');
const authMiddleware = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createGateCounterSchema, updateGateCounterSchema } = require('../validations/gate-counter-staff.validation');

router.get('/', authMiddleware , staffController.getGateCounters);
router.get('/stats',authMiddleware, requireRoles([RoleName.SUPER_ADMIN, RoleName.MARKET_MASTER]), staffController.getStats); 
router.post('/', authMiddleware, validate(createGateCounterSchema),requireRoles([RoleName.SUPER_ADMIN, RoleName.MARKET_MASTER]), staffController.createGateCounter);
router.put('/:id', authMiddleware, validate(updateGateCounterSchema), requireRoles([RoleName.SUPER_ADMIN, RoleName.MARKET_MASTER]), staffController.updateGateCounter)
router.delete('/:id', authMiddleware, requireRoles([RoleName.SUPER_ADMIN, RoleName.MARKET_MASTER]), staffController.deleteGateCounter);

module.exports = router;
