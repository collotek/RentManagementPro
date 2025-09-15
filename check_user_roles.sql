-- Check user roles and their mappings
USE RentalManagementDB;

PRINT '=== USERS AND THEIR ROLES ==='
SELECT Id, FirstName, LastName, Email, Role, CustomRoleId, IsActive
FROM Users
ORDER BY Role DESC, FirstName

PRINT '=== USERROLES TABLE ==='
SELECT Id, Name, Description, IsActive, IsSystemRole, Priority
FROM UserRoles
ORDER BY Priority DESC, Name

PRINT '=== CHECK ROLE MAPPING ==='
-- Check if there's a mismatch between User.Role enum and UserRoles.Name
SELECT DISTINCT u.Role as UserRoleEnum, ur.Name as UserRoleName
FROM Users u
LEFT JOIN UserRoles ur ON u.Role = ur.Name
ORDER BY u.Role



