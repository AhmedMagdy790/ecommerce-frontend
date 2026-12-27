// src/features/auth/utils/authHelpers.ts

import type { User } from "@/features/users/model/types/user.types";

type AuthUser = User | null | undefined;

export const hasRole = (user: AuthUser, roleName: string): boolean => {
  if (!user || !Array.isArray(user.roles)) return false;

  const target = roleName.trim().toLowerCase();
  return user.roles.some((role) => role?.name?.toLowerCase() === target);
};

export const hasAnyRole = (user: AuthUser, roleNames: string[]): boolean => {
  if (!user || !Array.isArray(user.roles) || roleNames.length === 0) {
    return false;
  }

  return roleNames.some((roleName) => hasRole(user, roleName));
};

export const hasPermission = (
  user: AuthUser,
  permissionName: string
): boolean => {
  if (!user) return false;

  const target = permissionName.trim().toLowerCase();

  if (
    Array.isArray(user.permissions) &&
    user.permissions.some((perm) => perm.toLowerCase() === target)
  ) {
    return true;
  }

  if (Array.isArray(user.roles)) {
    return user.roles.some((role) =>
      role?.permissions?.some(
        (perm) => perm?.name?.toLowerCase() === target
      )
    );
  }

  return false;
};

export const isAdmin = (user: AuthUser): boolean => {
  return hasRole(user, "admin");
};