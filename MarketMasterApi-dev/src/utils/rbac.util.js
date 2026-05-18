const normalizeRoleName = (value) => {
  if (typeof value !== 'string') return null;
  const role = value.trim();
  return role.length ? role : null;
};

const extractUserRoleNames = (user) => {
  if (!user || typeof user !== 'object') return [];

  const roles = [];

  const singleRole = normalizeRoleName(user.roleName);
  if (singleRole) roles.push(singleRole);

  if (Array.isArray(user.roleNames)) {
    user.roleNames.forEach((role) => {
      const name = normalizeRoleName(role);
      if (name) roles.push(name);
    });
  }

  if (Array.isArray(user.roles)) {
    user.roles.forEach((roleEntry) => {
      if (typeof roleEntry === 'string') {
        const name = normalizeRoleName(roleEntry);
        if (name) roles.push(name);
        return;
      }

      if (roleEntry && typeof roleEntry === 'object') {
        const name = normalizeRoleName(roleEntry.name || roleEntry.roleName);
        if (name) roles.push(name);
      }
    });
  }

  return Array.from(new Set(roles));
};

const toRoleSet = (roles) => {
  const items = Array.isArray(roles) ? roles : [roles];
  return new Set(
    items
      .map(normalizeRoleName)
      .filter(Boolean),
  );
};

const hasAnyRole = (user, requiredRoles) => {
  const required = toRoleSet(requiredRoles);
  if (!required.size) return true;

  const userRoles = toRoleSet(extractUserRoleNames(user));
  for (const role of required) {
    if (userRoles.has(role)) {
      return true;
    }
  }
  return false;
};

const hasAllRoles = (user, requiredRoles) => {
  const required = toRoleSet(requiredRoles);
  if (!required.size) return true;

  const userRoles = toRoleSet(extractUserRoleNames(user));
  for (const role of required) {
    if (!userRoles.has(role)) {
      return false;
    }
  }
  return true;
};

module.exports = {
  extractUserRoleNames,
  hasAnyRole,
  hasAllRoles,
};
