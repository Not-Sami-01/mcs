import type { UserRole } from '../access/roles';
import { staffAccess, type StaffAccess } from '../staff/access';

/**
 * Staff checks for the CSV routes. The rules themselves live in
 * `src/staff/access.ts` and are shared with the customer photo viewer.
 */

export type { StaffAccess };
export { jsonResponse } from '../staff/access';

export const PRODUCTS_CSV_ROLES = ['super-admin', 'product-manager'] as const;
export const LEADS_CSV_ROLES = ['super-admin', 'sales-support'] as const;

export async function staffCsvAccess(
  request: Request,
  roles: readonly UserRole[],
  forbiddenMessage: string,
): Promise<StaffAccess> {
  return staffAccess(request, roles, forbiddenMessage);
}

export function productsCsvAccess(request: Request): Promise<StaffAccess> {
  return staffCsvAccess(request, PRODUCTS_CSV_ROLES, 'This role cannot import or export products.');
}
