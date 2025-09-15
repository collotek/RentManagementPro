-- CORRECTED Documents Seeding Script
-- This matches your ACTUAL database schema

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

PRINT 'Starting corrected Documents seeding...'

-- Get existing data for relationships
DECLARE @PropertyId1 INT, @PropertyId2 INT, @PropertyId3 INT, @PropertyId4 INT
DECLARE @TenantId1 INT, @TenantId2 INT, @TenantId3 INT

SELECT @PropertyId1 = Id FROM Properties WHERE Name = 'Sunset Apartments'
SELECT @PropertyId2 = Id FROM Properties WHERE Name = 'Garden View Complex'
SELECT @PropertyId3 = Id FROM Properties WHERE Name = 'Executive Townhomes'
SELECT @PropertyId4 = Id FROM Properties WHERE Name = 'Riverside Lofts'

SELECT @TenantId1 = Id FROM Tenants WHERE FirstName = 'John' AND LastName = 'Doe'
SELECT @TenantId2 = Id FROM Tenants WHERE FirstName = 'Sarah' AND LastName = 'Johnson'
SELECT @TenantId3 = Id FROM Tenants WHERE FirstName = 'Michael' AND LastName = 'Chen'

-- Insert sample documents using CORRECT column names
INSERT INTO Documents (
    Name, Title, FileName, Type, FileType, FileSize, FilePath, 
    PropertyId, TenantId, UnitId, LeaseId, Status, Notes, 
    CreatedDate, LastUpdated, StoragePath, FileHash, Version, 
    AccessLevel, IsPublic, ExpirationDate
) VALUES 
-- Lease Documents
('Lease Agreement - Sunset Apartments Unit 001', 'Lease Agreement - Sunset Apartments Unit 001', 'lease_sunset_001', 'Lease', '.pdf', 250500, '/documents/sunset_apartments/', @PropertyId1, @TenantId1, NULL, NULL, 'active', 'Standard lease agreement for Unit 001', GETDATE(), GETDATE(), 'guid_lease_sunset_001.pdf', 'hash_lease_001', '1.0', 'public', 1, DATEADD(month, 12, GETDATE())),
('Lease Agreement - Garden View Unit 101', 'Lease Agreement - Garden View Unit 101', 'lease_garden_101', 'Lease', '.pdf', 280200, '/documents/garden_view/', @PropertyId2, @TenantId2, NULL, NULL, 'active', 'Standard lease agreement for Unit 101', GETDATE(), GETDATE(), 'guid_lease_garden_101.pdf', 'hash_lease_101', '1.0', 'public', 1, DATEADD(month, 12, GETDATE())),

-- Insurance Documents
('Property Insurance - Sunset Apartments', 'Property Insurance - Sunset Apartments', 'insurance_sunset', 'Insurance', '.pdf', 180500, '/documents/sunset_apartments/', @PropertyId1, NULL, NULL, NULL, 'active', 'Property insurance coverage document', GETDATE(), GETDATE(), 'guid_insurance_sunset.pdf', 'hash_insurance_sunset', '1.0', 'public', 1, DATEADD(month, 12, GETDATE())),
('Property Insurance - Garden View Complex', 'Property Insurance - Garden View Complex', 'insurance_garden', 'Insurance', '.pdf', 195800, '/documents/garden_view/', @PropertyId2, NULL, NULL, NULL, 'active', 'Property insurance coverage document', GETDATE(), GETDATE(), 'guid_insurance_garden.pdf', 'hash_insurance_garden', '1.0', 'public', 1, DATEADD(month, 12, GETDATE())),

-- Maintenance Documents
('Maintenance Report - HVAC Repair', 'Maintenance Report - HVAC Repair', 'maintenance_hvac', 'Maintenance', '.docx', 95300, '/documents/maintenance/', @PropertyId1, NULL, NULL, NULL, 'active', 'HVAC system maintenance report', GETDATE(), GETDATE(), 'guid_maintenance_hvac.docx', 'hash_maintenance_hvac', '1.0', 'public', 1, NULL),
('Maintenance Request - Plumbing Issue', 'Maintenance Request - Plumbing Issue', 'maintenance_plumbing', 'Maintenance', '.pdf', 120700, '/documents/maintenance/', @PropertyId2, NULL, NULL, NULL, 'active', 'Plumbing maintenance request form', GETDATE(), GETDATE(), 'guid_maintenance_plumbing.pdf', 'hash_maintenance_plumbing', '1.0', 'public', 1, NULL),

-- Financial Documents
('Rent Receipt - January 2025', 'Rent Receipt - January 2025', 'receipt_jan_2025', 'Receipt', '.pdf', 85200, '/documents/financial/', @PropertyId1, @TenantId1, NULL, NULL, 'active', 'Rent payment receipt for January 2025', GETDATE(), GETDATE(), 'guid_receipt_jan_2025.pdf', 'hash_receipt_jan_2025', '1.0', 'public', 1, NULL),
('Invoice - Property Management Fee', 'Invoice - Property Management Fee', 'invoice_management_fee', 'Invoice', '.pdf', 95800, '/documents/financial/', @PropertyId1, NULL, NULL, NULL, 'active', 'Monthly property management fee invoice', GETDATE(), GETDATE(), 'guid_invoice_management_fee.pdf', 'hash_invoice_management_fee', '1.0', 'public', 1, NULL),

-- Inspection Documents
('Property Inspection Report', 'Property Inspection Report', 'inspection_annual', 'Inspection', '.pdf', 320500, '/documents/inspections/', @PropertyId1, NULL, NULL, NULL, 'active', 'Annual property inspection report', GETDATE(), GETDATE(), 'guid_inspection_annual.pdf', 'hash_inspection_annual', '1.0', 'public', 1, NULL),
('Unit Inspection - Unit 001', 'Unit Inspection - Unit 001', 'inspection_unit_001', 'Inspection', '.pdf', 150300, '/documents/inspections/', @PropertyId1, @TenantId1, NULL, NULL, 'active', 'Unit inspection report for Unit 001', GETDATE(), GETDATE(), 'guid_inspection_unit_001.pdf', 'hash_inspection_unit_001', '1.0', 'public', 1, NULL),

-- Application Documents
('Tenant Application - John Doe', 'Tenant Application - John Doe', 'application_john_doe', 'Application', '.pdf', 210700, '/documents/applications/', @PropertyId1, @TenantId1, NULL, NULL, 'active', 'Tenant application form for John Doe', GETDATE(), GETDATE(), 'guid_application_john_doe.pdf', 'hash_application_john_doe', '1.0', 'public', 1, NULL),
('Tenant Application - Sarah Johnson', 'Tenant Application - Sarah Johnson', 'application_sarah_johnson', 'Application', '.pdf', 195400, '/documents/applications/', @PropertyId2, @TenantId2, NULL, NULL, 'active', 'Tenant application form for Sarah Johnson', GETDATE(), GETDATE(), 'guid_application_sarah_johnson.pdf', 'hash_application_sarah_johnson', '1.0', 'public', 1, NULL),

-- Contract Documents
('Service Contract - Cleaning Services', 'Service Contract - Cleaning Services', 'contract_cleaning', 'Contract', '.pdf', 180900, '/documents/contracts/', @PropertyId1, NULL, NULL, NULL, 'active', 'Cleaning services contract agreement', GETDATE(), GETDATE(), 'guid_contract_cleaning.pdf', 'hash_contract_cleaning', '1.0', 'public', 1, DATEADD(month, 24, GETDATE())),
('Service Contract - Security Services', 'Service Contract - Security Services', 'contract_security', 'Contract', '.pdf', 220600, '/documents/contracts/', @PropertyId2, NULL, NULL, NULL, 'active', 'Security services contract agreement', GETDATE(), GETDATE(), 'guid_contract_security.pdf', 'hash_contract_security', '1.0', 'public', 1, DATEADD(month, 24, GETDATE())),

-- Tax Documents
('Property Tax Assessment', 'Property Tax Assessment', 'tax_assessment', 'Tax', '.pdf', 145800, '/documents/tax/', @PropertyId1, NULL, NULL, NULL, 'active', 'Annual property tax assessment', GETDATE(), GETDATE(), 'guid_tax_assessment.pdf', 'hash_tax_assessment', '1.0', 'public', 1, NULL),
('Tax Deduction Summary', 'Tax Deduction Summary', 'tax_deductions', 'Tax', '.pdf', 165300, '/documents/tax/', @PropertyId1, NULL, NULL, NULL, 'active', 'Tax deduction summary for property expenses', GETDATE(), GETDATE(), 'guid_tax_deductions.pdf', 'hash_tax_deductions', '1.0', 'public', 1, NULL),

-- Certificate Documents
('Occupancy Certificate', 'Occupancy Certificate', 'certificate_occupancy', 'Certificate', '.pdf', 95700, '/documents/certificates/', @PropertyId1, NULL, NULL, NULL, 'active', 'Occupancy certificate for the property', GETDATE(), GETDATE(), 'guid_certificate_occupancy.pdf', 'hash_certificate_occupancy', '1.0', 'public', 1, DATEADD(month, 60, GETDATE())),
('Fire Safety Certificate', 'Fire Safety Certificate', 'certificate_fire_safety', 'Certificate', '.pdf', 110400, '/documents/certificates/', @PropertyId2, NULL, NULL, NULL, 'active', 'Fire safety compliance certificate', GETDATE(), GETDATE(), 'guid_certificate_fire_safety.pdf', 'hash_certificate_fire_safety', '1.0', 'public', 1, DATEADD(month, 60, GETDATE()))

PRINT 'Documents seeding completed!'
PRINT 'Inserted ' + CAST(@@ROWCOUNT AS VARCHAR) + ' documents'

-- Verify the data
SELECT COUNT(*) as TotalDocuments FROM Documents
GO

-- Show sample of inserted documents
SELECT TOP 5 Id, Name, Title, Type, Status, PropertyId, TenantId FROM Documents ORDER BY Id
GO










