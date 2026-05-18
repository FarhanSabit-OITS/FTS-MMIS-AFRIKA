const RoleName = Object.freeze({
  GUEST: 'Guest',
  SUPER_ADMIN: 'SuperAdmin',
  MARKET_MASTER: 'MarketMaster',
  GATE_COUNTER: 'GateCounter',
  HEALTH_INSPECTOR: 'HealthInspector',
  SECURITY_GUARD: 'SecurityGuard',
  STOCK_COUNTER: 'StockCounter',
  VENDOR: 'Vendor',
  SUPPLIER: 'Supplier',
});

const RoleGroup = Object.freeze({
  ADMIN: Object.freeze([RoleName.SUPER_ADMIN, RoleName.MARKET_MASTER]),
  SUPER_ADMIN_ONLY: Object.freeze([RoleName.SUPER_ADMIN]),
  MARKET_MASTER_ONLY: Object.freeze([RoleName.MARKET_MASTER]),
});

module.exports = {
  RoleName,
  RoleGroup,
};
