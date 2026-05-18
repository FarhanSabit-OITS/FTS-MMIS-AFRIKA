const { extractUserRoleNames, hasAnyRole, hasAllRoles } = require('../utils/rbac.util');
const { RoleGroup } = require('../constants/role.constant');

function requireRoles(requiredRoles, options = {}) {
  const {
    match = 'any',
    message = 'Forbidden: Insufficient role permissions',
  } = options;

  const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];

  return function rbacMiddleware(req, res, next) {
    
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Authentication required',
      });
    }

    const allowed = match === 'all'
      ? hasAllRoles(req.user, roles)
      : hasAnyRole(req.user, roles);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message,
        data: {
          requiredRoles: roles,
          userRoles: extractUserRoleNames(req.user),
        },
      });
    }

    return next();
  };
}

const requireAdminRoles = requireRoles(RoleGroup.ADMIN, {
  message: 'Forbidden: Admin privileges required',
});

const requireSuperAdminRole = requireRoles(RoleGroup.SUPER_ADMIN_ONLY, {
  message: 'Forbidden: This endpoint requires SuperAdmin privileges',
});

module.exports = {
  requireRoles,
  requireAdminRoles,
  requireSuperAdminRole,
};
