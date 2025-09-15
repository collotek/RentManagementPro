-- Check if permission tables exist and their structure
USE RentalManagementDB;

-- Check if UserRoles table exists
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'UserRoles')
BEGIN
    PRINT 'UserRoles table exists'
    SELECT 'UserRoles' as TableName, COUNT(*) as RecordCount FROM UserRoles
END
ELSE
BEGIN
    PRINT 'UserRoles table does NOT exist'
END

-- Check if Permissions table exists
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Permissions')
BEGIN
    PRINT 'Permissions table exists'
    SELECT 'Permissions' as TableName, COUNT(*) as RecordCount FROM Permissions
END
ELSE
BEGIN
    PRINT 'Permissions table does NOT exist'
END

-- Check if RolePermissions table exists
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'RolePermissions')
BEGIN
    PRINT 'RolePermissions table exists'
    SELECT 'RolePermissions' as TableName, COUNT(*) as RecordCount FROM RolePermissions
END
ELSE
BEGIN
    PRINT 'RolePermissions table does NOT exist'
END

-- Show table structures if they exist
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'UserRoles')
BEGIN
    PRINT 'UserRoles table structure:'
    SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_NAME = 'UserRoles'
    ORDER BY ORDINAL_POSITION
END

IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Permissions')
BEGIN
    PRINT 'Permissions table structure:'
    SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_NAME = 'Permissions'
    ORDER BY ORDINAL_POSITION
END

IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'RolePermissions')
BEGIN
    PRINT 'RolePermissions table structure:'
    SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_NAME = 'RolePermissions'
    ORDER BY ORDINAL_POSITION
END



