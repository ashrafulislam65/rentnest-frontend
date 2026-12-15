export const PERMISSIONS = [
    { key: 'MANAGE_USERS', label: 'Manage users', hint: 'View users, ban or unban tenants and landlords' },
    { key: 'MANAGE_PROPERTIES', label: 'Manage properties', hint: 'View all property listings' },
    { key: 'VIEW_RENTALS', label: 'View rentals', hint: 'View all rental requests' },
    { key: 'MANAGE_CATEGORIES', label: 'Manage categories', hint: 'Create, rename and delete categories' },
    { key: 'VIEW_LOGS', label: 'View activity logs', hint: 'Activity logs and rental timelines' },
    { key: 'VERIFY_LISTINGS', label: 'Verify leaseholder listings', hint: 'Review lease documents and approve or reject listings' },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]['key'];

type Actor = { role: string; permissions?: string[] } | null | undefined;

export const isAdminRole = (role?: string) => role === 'ADMIN' || role === 'SUPER_ADMIN';

// Super admin passes everything; a sub-admin needs the permission ticked
export function hasPermission(user: Actor, permission?: PermissionKey) {
    if (!user) return false;
    if (user.role === 'SUPER_ADMIN') return true;
    if (user.role !== 'ADMIN') return false;
    return permission ? (user.permissions ?? []).includes(permission) : true;
}

// A SUPER_ADMIN may open every ADMIN page
export function canAccessRole(userRole: string | undefined, required: string) {
    return userRole === required || (required === 'ADMIN' && userRole === 'SUPER_ADMIN');
}

export function dashboardPathFor(role: string) {
    if (role === 'ADMIN' || role === 'SUPER_ADMIN') return '/dashboard/admin';
    if (role === 'LANDLORD') return '/dashboard/landlord';
    return '/dashboard/tenant';
}