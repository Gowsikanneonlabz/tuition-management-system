import { SetMetadata } from '@nestjs/common';

/**
 * Public Route Decorator - Marks route as public (skips auth guards)
 */
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
