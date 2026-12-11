export interface RoleChecker {
    hasRole(role: string): boolean;
    hasAuthority(authority: string): boolean;
}
