-- Update Documents table schema to match enhanced model
-- Add missing columns for file storage and access control

USE [RentalManagementDB]
GO

-- Add StoragePath column for file storage
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'StoragePath')
BEGIN
    ALTER TABLE [Documents] ADD [StoragePath] nvarchar(500) NULL
    PRINT 'Added StoragePath column'
END

-- Add FileHash column for file integrity
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'FileHash')
BEGIN
    ALTER TABLE [Documents] ADD [FileHash] nvarchar(100) NULL
    PRINT 'Added FileHash column'
END

-- Add Version column for document versioning
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'Version')
BEGIN
    ALTER TABLE [Documents] ADD [Version] nvarchar(50) NULL
    PRINT 'Added Version column'
END

-- Add AccessLevel column for access control
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'AccessLevel')
BEGIN
    ALTER TABLE [Documents] ADD [AccessLevel] nvarchar(100) NULL DEFAULT 'public'
    PRINT 'Added AccessLevel column'
END

-- Add IsPublic column for public/private documents
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Documents' AND COLUMN_NAME = 'IsPublic')
BEGIN
    ALTER TABLE [Documents] ADD [IsPublic] bit NULL DEFAULT 1
    PRINT 'Added IsPublic column'
END

-- Update existing records to have default values
UPDATE [Documents] SET [AccessLevel] = 'public' WHERE [AccessLevel] IS NULL
UPDATE [Documents] SET [IsPublic] = 1 WHERE [IsPublic] IS NULL
UPDATE [Documents] SET [Version] = '1.0' WHERE [Version] IS NULL

PRINT 'Documents table schema updated successfully!'
GO










