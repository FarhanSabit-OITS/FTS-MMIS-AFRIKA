const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const { requireRoles } = require("../middleware/rbac.middleware");
const { RoleName } = require("../constants/role.constant");
const { validate } = require("../middleware/validate.middleware");
const marketGateController = require("../controllers/marketGate.controller");
const {
  createMarketGateSchema,
  updateMarketGateSchema,
  getMarketGatesQuerySchema,
} = require("../validations/marketGate.validation");

const requireGateManagerRole = requireRoles([RoleName.SUPER_ADMIN, RoleName.MARKET_MASTER], {
  message: "Forbidden: Only SuperAdmin or MarketMaster can manage market gates",
});

router.use(authMiddleware);

router.post("/", requireGateManagerRole, validate(createMarketGateSchema), marketGateController.create);
router.get("/", validate(getMarketGatesQuerySchema), marketGateController.getAll);
router.get("/market/:marketId", marketGateController.getByMarketId);
router.get("/:id", marketGateController.getById);
router.put("/:id", requireGateManagerRole, validate(updateMarketGateSchema), marketGateController.update);
router.delete("/:id", requireGateManagerRole, marketGateController.remove);

module.exports = router;
