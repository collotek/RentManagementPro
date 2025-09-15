-- Test script to debug permission saving
USE RentalManagementDB;

-- First, let's see the current state
PRINT '=== BEFORE TEST ==='
SELECT r.Name as RoleName, COUNT(rp.Id) as PermissionCount
FROM UserRoles r
LEFT JOIN RolePermissions rp ON r.Id = rp.RoleId
WHERE r.Name = 'PropertyManager'
GROUP BY r.Id, r.Name, r.Priority

-- Let's manually add some permissions to PropertyManager to test
PRINT '=== ADDING TEST PERMISSIONS ==='

-- Get PropertyManager role ID
DECLARE @PropertyManagerId INT = (SELECT Id FROM UserRoles WHERE Name = 'PropertyManager')
PRINT 'PropertyManager Role ID: ' + CAST(@PropertyManagerId AS VARCHAR(10))

-- Get some permission IDs for testing
DECLARE @DashboardViewId INT = (SELECT Id FROM Permissions WHERE Module = 'dashboard' AND Action = 'view')
DECLARE @PropertiesViewId INT = (SELECT Id FROM Permissions WHERE Module = 'properties' AND Action = 'view')
DECLARE @PropertiesCreateId INT = (SELECT Id FROM Permissions WHERE Module = 'properties' AND Action = 'create')

PRINT 'Dashboard View Permission ID: ' + CAST(@DashboardViewId AS VARCHAR(10))
PRINT 'Properties View Permission ID: ' + CAST(@PropertiesViewId AS VARCHAR(10))
PRINT 'Properties Create Permission ID: ' + CAST(@PropertiesCreateId AS VARCHAR(10))

-- Add test permissions
INSERT INTO RolePermissions (RoleId, PermissionId, CanGrant, CreatedAt)
VALUES 
    (@PropertyManagerId, @DashboardViewId, 0, GETUTCDATE()),
    (@PropertyManagerId, @PropertiesViewId, 0, GETUTCDATE()),
    (@PropertyManagerId, @PropertiesCreateId, 0, GETUTCDATE())

PRINT '=== AFTER ADDING TEST PERMISSIONS ==='
SELECT r.Name as RoleName, COUNT(rp.Id) as PermissionCount
FROM UserRoles r
LEFT JOIN RolePermissions rp ON r.Id = rp.RoleId
WHERE r.Name = 'PropertyManager'
GROUP BY r.Id, r.Name, r.Priority

-- Show the actual permissions
SELECT r.Name as RoleName, p.Name as PermissionName, p.Module, p.Action
FROM UserRoles r
JOIN RolePermissions rp ON r.Id = rp.RoleId
JOIN Permissions p ON rp.PermissionId = p.Id
WHERE r.Name = 'PropertyManager'
ORDER BY p.Module, p.Action



