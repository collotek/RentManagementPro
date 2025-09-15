-- Check the actual data in permission tables
USE RentalManagementDB;

PRINT '=== USER ROLES ==='
SELECT Id, Name, Description, IsActive, IsSystemRole, Priority, CreatedAt, UpdatedAt
FROM UserRoles
ORDER BY Priority DESC, Name

PRINT '=== PERMISSIONS (first 20) ==='
SELECT TOP 20 Id, Name, Description, Module, Action, Resource, IsActive, CreatedAt
FROM Permissions
ORDER BY Module, Action

PRINT '=== ROLE PERMISSIONS (first 20) ==='
SELECT TOP 20 rp.Id, r.Name as RoleName, p.Name as PermissionName, p.Module, p.Action, rp.CanGrant, rp.CreatedAt
FROM RolePermissions rp
JOIN UserRoles r ON rp.RoleId = r.Id
JOIN Permissions p ON rp.PermissionId = p.Id
ORDER BY r.Name, p.Module, p.Action

PRINT '=== PERMISSION COUNTS BY MODULE ==='
SELECT Module, COUNT(*) as PermissionCount
FROM Permissions
GROUP BY Module
ORDER BY Module

PRINT '=== ROLE PERMISSION COUNTS ==='
SELECT r.Name as RoleName, COUNT(rp.Id) as PermissionCount
FROM UserRoles r
LEFT JOIN RolePermissions rp ON r.Id = rp.RoleId
GROUP BY r.Id, r.Name, r.Priority
ORDER BY r.Priority DESC, r.Name
