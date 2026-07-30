// Hằng số role dùng chung toàn hệ thống. KHÔNG đổi giá trị 1/2 hiện có
// (dữ liệu users thật đang dùng) — chỉ thêm 2 role mới phía sau.
export const ROLES = {
  CUSTOMER: 1,
  ADMIN: 2,
  MANAGER: 3,
  STAFF: 4,
};

export const ROLE_LABELS = {
  [ROLES.CUSTOMER]: 'Customer',
  [ROLES.ADMIN]: 'Admin',
  [ROLES.MANAGER]: 'Manager',
  [ROLES.STAFF]: 'Staff',
};

// Các role được coi là "nhân sự quản trị" — được vào /admin/*.
export const ADMIN_TIER_ROLES = [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF];

export function hasRole(user, allowedRoles) {
  if (!user) return false;
  return allowedRoles.includes(Number(user.role));
}

export function isAdminTier(user) {
  return hasRole(user, ADMIN_TIER_ROLES);
}
