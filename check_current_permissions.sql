-- Check current permission state for all roles
USE RentalManagementDB;

PRINT '=== CURRENT ROLE PERMISSION COUNTS ==='
SELECT r.Name as RoleName, COUNT(rp.Id) as PermissionCount
FROM UserRoles r
LEFT JOIN RolePermissions rp ON r.Id = rp.RoleId
GROUP BY r.Id, r.Name, r.Priority
ORDER BY r.Priority DESC, r.Name

PRINT '=== PROPERTYMANAGER PERMISSIONS ==='
SELECT r.Name as RoleName, p.Name as PermissionName, p.Module, p.Action, rp.CreatedAt
FROM UserRoles r
JOIN RolePermissions rp ON r.Id = rp.RoleId
JOIN Permissions p ON rp.PermissionId = p.Id
WHERE r.Name = 'PropertyManager'
ORDER BY p.Module, p.Action

PRINT '=== ALL ROLE PERMISSIONS (first 20) ==='
SELECT TOP 20 r.Name as RoleName, p.Name as PermissionName, p.Module, p.Action
FROM UserRoles r
JOIN RolePermissions rp ON r.Id = rp.RoleId
JOIN Permissions p ON rp.PermissionId = p.Id
ORDER BY r.Name, p.Module, p.Action



