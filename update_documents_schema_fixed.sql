-- Update Documents table schema to match enhanced model
-- Add missing columns for file storage and access control

USE [RentalManagementDB]
GO

-- Check if Documents table exists
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Documents')
BEGIN
    PRINT 'Documents table does not exist. Please check your database.'
    RETURN
END

PRINT 'Starting Documents table schema update...'

-- Add StoragePath column for file storage
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'StoragePath')
BEGIN
    ALTER TABLE [Documents] ADD [StoragePath] nvarchar(500) NULL
    PRINT 'Added StoragePath column'
END
ELSE
BEGIN
    PRINT 'StoragePath column already exists'
END

-- Add FileHash column for file integrity
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'FileHash')
BEGIN
    ALTER TABLE [Documents] ADD [FileHash] nvarchar(100) NULL
    PRINT 'Added FileHash column'
END
ELSE
BEGIN
    PRINT 'FileHash column already exists'
END

-- Add Version column for document versioning
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'Version')
BEGIN
    ALTER TABLE [Documents] ADD [Version] nvarchar(50) NULL
    PRINT 'Added Version column'
END
ELSE
BEGIN
    PRINT 'Version column already exists'
END

-- Add AccessLevel column for access control
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'AccessLevel')
BEGIN
    ALTER TABLE [Documents] ADD [AccessLevel] nvarchar(100) NULL
    PRINT 'Added AccessLevel column'
END
ELSE
BEGIN
    PRINT 'AccessLevel column already exists'
END

-- Add IsPublic column for public/private documents
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'IsPublic')
BEGIN
    ALTER TABLE [Documents] ADD [IsPublic] bit NULL
    PRINT 'Added IsPublic column'
END
ELSE
BEGIN
    PRINT 'IsPublic column already exists'
END

-- Set default values for existing records (only if columns exist)
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'AccessLevel')
BEGIN
    UPDATE [Documents] SET [AccessLevel] = 'public' WHERE [AccessLevel] IS NULL
    PRINT 'Updated AccessLevel default values'
END

IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'IsPublic')
BEGIN
    UPDATE [Documents] SET [IsPublic] = 1 WHERE [IsPublic] IS NULL
    PRINT 'Updated IsPublic default values'
END

IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'Version')
BEGIN
    UPDATE [Documents] SET [Version] = '1.0' WHERE [Version] IS NULL
    PRINT 'Updated Version default values'
END

PRINT 'Documents table schema update completed!'
GO

-- Show current Documents table structure
SELECT 
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE,
    COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'Documents'
ORDER BY ORDINAL_POSITION
GO










