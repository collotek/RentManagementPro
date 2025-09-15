-- Check user status
USE RentalManagementDB;

PRINT '=== USER STATUS ==='
SELECT Id, FirstName, LastName, Email, Role, IsActive, CreatedAt
FROM Users
ORDER BY Role DESC, FirstName



