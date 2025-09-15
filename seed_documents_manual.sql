-- Manual Documents Seeding Script
-- This will populate the Documents table with sample data

USE [RentalManagementDB]
GO

-- Check if Documents table exists and has the right structure
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Documents')
BEGIN
    PRINT 'Documents table does not exist!'
    RETURN
END

-- Check if we already have documents
IF EXISTS (SELECT TOP 1 1 FROM Documents)
BEGIN
    PRINT 'Documents table already has data. Skipping seeding.'
    RETURN
END

PRINT 'Starting manual Documents seeding...'

-- Get existing data for relationships
DECLARE @PropertyId1 INT, @PropertyId2 INT, @PropertyId3 INT, @PropertyId4 INT
DECLARE @TenantId1 INT, @TenantId2 INT, @TenantId3 INT

SELECT @PropertyId1 = Id FROM Properties WHERE Name = 'Sunset Apartments'
SELECT @PropertyId2 = Id FROM Properties WHERE Name = 'Garden View Complex'
SELECT @PropertyId3 = Id FROM Properties WHERE Name = 'Executive Townhomes'
SELECT @PropertyId4 = Id FROM Properties WHERE Name = 'Riverside Lofts'

SELECT @TenantId1 = Id FROM Tenants WHERE FirstName = 'John' AND LastName = 'Doe'
SELECT @TenantId2 = Id FROM Tenants WHERE FirstName = 'Jane' AND LastName = 'Smith'
SELECT @TenantId3 = Id FROM Tenants WHERE FirstName = 'Mike' AND LastName = 'Johnson'

-- Insert sample documents
INSERT INTO Documents (
    Title, Type, Category, Description, FileName, FileExtension, 
    FileSize, FilePath, StoragePath, MimeType, Status, Version, 
    AccessLevel, IsPublic, DateCreated, LastModified, PropertyId, TenantId
) VALUES 
-- Lease Documents
('Lease Agreement - Sunset Apartments Unit 001', 'Lease', 'Legal', 'Standard lease agreement for Unit 001', 'lease_sunset_001', '.pdf', 250.5, '/documents/sunset_apartments/', 'guid_lease_sunset_001.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId1, @TenantId1),
('Lease Agreement - Garden View Unit 101', 'Lease', 'Legal', 'Standard lease agreement for Unit 101', 'lease_garden_101', '.pdf', 280.2, '/documents/garden_view/', 'guid_lease_garden_101.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId2, @TenantId2),

-- Insurance Documents
('Property Insurance - Sunset Apartments', 'Insurance', 'Property', 'Property insurance coverage document', 'insurance_sunset', '.pdf', 180.5, '/documents/sunset_apartments/', 'guid_insurance_sunset.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId1, NULL),
('Property Insurance - Garden View Complex', 'Insurance', 'Property', 'Property insurance coverage document', 'insurance_garden', '.pdf', 195.8, '/documents/garden_view/', 'guid_insurance_garden.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId2, NULL),

-- Maintenance Documents
('Maintenance Report - HVAC Repair', 'Maintenance', 'Maintenance', 'HVAC system maintenance report', 'maintenance_hvac', '.docx', 95.3, '/documents/maintenance/', 'guid_maintenance_hvac.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId1, NULL),
('Maintenance Request - Plumbing Issue', 'Maintenance', 'Maintenance', 'Plumbing maintenance request form', 'maintenance_plumbing', '.pdf', 120.7, '/documents/maintenance/', 'guid_maintenance_plumbing.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId2, NULL),

-- Financial Documents
('Rent Receipt - January 2025', 'Receipt', 'Financial', 'Rent payment receipt for January 2025', 'receipt_jan_2025', '.pdf', 85.2, '/documents/financial/', 'guid_receipt_jan_2025.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId1, @TenantId1),
('Invoice - Property Management Fee', 'Invoice', 'Financial', 'Monthly property management fee invoice', 'invoice_management_fee', '.pdf', 95.8, '/documents/financial/', 'guid_invoice_management_fee.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId1, NULL),

-- Inspection Documents
('Property Inspection Report', 'Inspection', 'Property', 'Annual property inspection report', 'inspection_annual', '.pdf', 320.5, '/documents/inspections/', 'guid_inspection_annual.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId1, NULL),
('Unit Inspection - Unit 001', 'Inspection', 'Property', 'Unit inspection report for Unit 001', 'inspection_unit_001', '.pdf', 150.3, '/documents/inspections/', 'guid_inspection_unit_001.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId1, @TenantId1),

-- Application Documents
('Tenant Application - John Doe', 'Application', 'Tenant', 'Tenant application form for John Doe', 'application_john_doe', '.pdf', 210.7, '/documents/applications/', 'guid_application_john_doe.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId1, @TenantId1),
('Tenant Application - Jane Smith', 'Application', 'Tenant', 'Tenant application form for Jane Smith', 'application_jane_smith', '.pdf', 195.4, '/documents/applications/', 'guid_application_jane_smith.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId2, @TenantId2),

-- Contract Documents
('Service Contract - Cleaning Services', 'Contract', 'Administrative', 'Cleaning services contract agreement', 'contract_cleaning', '.pdf', 180.9, '/documents/contracts/', 'guid_contract_cleaning.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId1, NULL),
('Service Contract - Security Services', 'Contract', 'Administrative', 'Security services contract agreement', 'contract_security', '.pdf', 220.6, '/documents/contracts/', 'guid_contract_security.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId2, NULL),

-- Tax Documents
('Property Tax Assessment', 'Tax', 'Financial', 'Annual property tax assessment', 'tax_assessment', '.pdf', 145.8, '/documents/tax/', 'guid_tax_assessment.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId1, NULL),
('Tax Deduction Summary', 'Tax', 'Financial', 'Tax deduction summary for property expenses', 'tax_deductions', '.pdf', 165.3, '/documents/tax/', 'guid_tax_deductions.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId1, NULL),

-- Certificate Documents
('Occupancy Certificate', 'Certificate', 'Compliance', 'Occupancy certificate for the property', 'certificate_occupancy', '.pdf', 95.7, '/documents/certificates/', 'guid_certificate_occupancy.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId1, NULL),
('Fire Safety Certificate', 'Certificate', 'Compliance', 'Fire safety compliance certificate', 'certificate_fire_safety', '.pdf', 110.4, '/documents/certificates/', 'guid_certificate_fire_safety.pdf', 'application/pdf', 'active', '1.0', 'public', 1, GETDATE(), GETDATE(), @PropertyId2, NULL)

PRINT 'Documents seeding completed!'
PRINT 'Inserted ' + CAST(@@ROWCOUNT AS VARCHAR) + ' documents'

-- Verify the data
SELECT COUNT(*) as TotalDocuments FROM Documents
GO

-- Show sample of inserted documents
SELECT TOP 5 Id, Title, Type, Category, Status, PropertyId, TenantId FROM Documents ORDER BY Id
GO










