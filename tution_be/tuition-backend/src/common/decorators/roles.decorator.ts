import { SetMetadata } from '@nestjs/common';
import { ROLE_ENUM } from '../constants/app.constants';

/**
 * Roles Decorator - Specifies required roles for a route
 */
export const ROLES_KEY = 'roles';
export const Roles = (...roles: (typeof ROLE_ENUM)[keyof typeof ROLE_ENUM][]) =>
  SetMetadata(ROLES_KEY, roles);
