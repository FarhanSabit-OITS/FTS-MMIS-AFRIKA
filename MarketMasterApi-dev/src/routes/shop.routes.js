const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const { requireRoles } = require("../middleware/rbac.middleware");
const { RoleGroup } = require("../constants/role.constant");
const { validate } = require("../middleware/validate.middleware");
const { getShopsQuerySchema, createShopSchema } = require("../validations/shop.validation");
const shopController = require("../controllers/shop.controller");

const requireMarketMasterRole = requireRoles(RoleGroup.MARKET_MASTER_ONLY, {
  message: "Forbidden: Only MarketMaster can create shops",
});

router.post("/", authMiddleware, requireMarketMasterRole, validate(createShopSchema), shopController.createShop);
router.get("/", validate(getShopsQuerySchema), shopController.getShops);
router.get("/:id", shopController.getShopDetails);
router.put("/:id", validate(createShopSchema), shopController.editShop);
router.delete('/:id', shopController.deleteShop);

module.exports = router;
