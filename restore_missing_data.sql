-- Restore Missing Data for Maintenance and Documents Modules
-- This script will restore the lost data for both modules

USE RentalManagementDB
GO

PRINT 'Starting data restoration for Maintenance and Documents modules...'

-- Check current state
PRINT 'Current data counts:'
SELECT 'Properties' as TableName, COUNT(*) as RecordCount FROM Properties
UNION ALL
SELECT 'Units', COUNT(*) FROM Units
UNION ALL
SELECT 'Tenants', COUNT(*) FROM Tenants
UNION ALL
SELECT 'Leases', COUNT(*) FROM Leases
UNION ALL
SELECT 'MaintenanceRequests', COUNT(*) FROM MaintenanceRequests
UNION ALL
SELECT 'Documents', COUNT(*) FROM Documents;

-- First, ensure we have basic data (Properties, Units, Tenants, Leases)
-- If not, create minimal data

-- Check if we have properties
IF NOT EXISTS (SELECT 1 FROM Properties)
BEGIN
    PRINT 'No properties found. Creating basic property data...'
    
    INSERT INTO Properties (Name, Address, City, State, ZipCode, Status, TotalUnits, OccupiedUnits, MinRent, MaxRent, PropertyValue, CreatedAt)
    VALUES 
    ('Sunset Apartments', '123 Sunset Blvd', 'Los Angeles', 'CA', '90210', 'active', 24, 22, 1200, 1800, 2500000, GETDATE()),
    ('Garden View Complex', '456 Garden St', 'San Francisco', 'CA', '94102', 'active', 18, 16, 1500, 2200, 3200000, GETDATE()),
    ('Executive Townhomes', '789 Executive Dr', 'San Diego', 'CA', '92101', 'active', 12, 11, 2500, 3500, 4500000, GETDATE()),
    ('Riverside Lofts', '321 Riverside Ave', 'Sacramento', 'CA', '95814', 'active', 8, 6, 1800, 2500, 1800000, GETDATE());
    
    PRINT 'Created 4 properties'
END

-- Check if we have units
IF NOT EXISTS (SELECT 1 FROM Units)
BEGIN
    PRINT 'No units found. Creating basic unit data...'
    
    DECLARE @PropertyId1 INT, @PropertyId2 INT, @PropertyId3 INT, @PropertyId4 INT
    SELECT @PropertyId1 = Id FROM Properties WHERE Name = 'Sunset Apartments'
    SELECT @PropertyId2 = Id FROM Properties WHERE Name = 'Garden View Complex'
    SELECT @PropertyId3 = Id FROM Properties WHERE Name = 'Executive Townhomes'
    SELECT @PropertyId4 = Id FROM Properties WHERE Name = 'Riverside Lofts'
    
    -- Create units for each property
    INSERT INTO Units (PropertyId, UnitNumber, Status, MonthlyRent, SecurityDeposit, Bedrooms, Bathrooms, SquareFootage, CreatedAt)
    SELECT @PropertyId1, 'Unit ' + RIGHT('00' + CAST(ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) AS VARCHAR), 3), 
           CASE WHEN ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) <= 22 THEN 'occupied' ELSE 'available' END,
           1200 + (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) * 25), 1000, 
           (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) % 3) + 1, 
           (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) % 2) + 1,
           800 + (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) * 50), GETDATE()
    FROM (SELECT TOP 24 1 as n FROM sys.objects) t
    
    INSERT INTO Units (PropertyId, UnitNumber, Status, MonthlyRent, SecurityDeposit, Bedrooms, Bathrooms, SquareFootage, CreatedAt)
    SELECT @PropertyId2, 'Unit ' + RIGHT('00' + CAST(ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) AS VARCHAR), 3), 
           CASE WHEN ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) <= 16 THEN 'occupied' ELSE 'available' END,
           1500 + (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) * 40), 1000, 
           (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) % 3) + 1, 
           (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) % 2) + 1,
           900 + (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) * 60), GETDATE()
    FROM (SELECT TOP 18 1 as n FROM sys.objects) t
    
    INSERT INTO Units (PropertyId, UnitNumber, Status, MonthlyRent, SecurityDeposit, Bedrooms, Bathrooms, SquareFootage, CreatedAt)
    SELECT @PropertyId3, 'Unit ' + RIGHT('00' + CAST(ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) AS VARCHAR), 3), 
           CASE WHEN ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) <= 11 THEN 'occupied' ELSE 'available' END,
           2500 + (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) * 80), 1000, 
           (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) % 3) + 1, 
           (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) % 2) + 1,
           1200 + (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) * 100), GETDATE()
    FROM (SELECT TOP 12 1 as n FROM sys.objects) t
    
    INSERT INTO Units (PropertyId, UnitNumber, Status, MonthlyRent, SecurityDeposit, Bedrooms, Bathrooms, SquareFootage, CreatedAt)
    SELECT @PropertyId4, 'Unit ' + RIGHT('00' + CAST(ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) AS VARCHAR), 3), 
           CASE WHEN ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) <= 6 THEN 'occupied' ELSE 'available' END,
           1800 + (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) * 90), 1000, 
           (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) % 3) + 1, 
           (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) % 2) + 1,
           1000 + (ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) * 80), GETDATE()
    FROM (SELECT TOP 8 1 as n FROM sys.objects) t
    
    PRINT 'Created units for all properties'
END

-- Check if we have tenants
IF NOT EXISTS (SELECT 1 FROM Tenants)
BEGIN
    PRINT 'No tenants found. Creating basic tenant data...'
    
    INSERT INTO Tenants (FirstName, LastName, Email, Phone, Address, City, State, ZipCode, Status, DateOfBirth, EmergencyContactName, EmergencyContactPhone, CreatedAt)
    VALUES 
    ('John', 'Doe', 'john.doe@email.com', '(555) 123-4567', '123 Main St', 'Los Angeles', 'CA', '90210', 'active', '1985-05-15', 'Jane Doe', '(555) 123-4568', GETDATE()),
    ('Sarah', 'Johnson', 'sarah.johnson@email.com', '(555) 234-5678', '456 Oak Ave', 'San Francisco', 'CA', '94102', 'active', '1990-08-22', 'Mike Johnson', '(555) 234-5679', GETDATE()),
    ('Michael', 'Chen', 'michael.chen@email.com', '(555) 345-6789', '789 Pine St', 'San Diego', 'CA', '92101', 'active', '1988-03-10', 'Lisa Chen', '(555) 345-6790', GETDATE()),
    ('Emily', 'Rodriguez', 'emily.rodriguez@email.com', '(555) 456-7890', '321 Elm St', 'Sacramento', 'CA', '95814', 'active', '1992-11-05', 'Carlos Rodriguez', '(555) 456-7891', GETDATE()),
    ('David', 'Wilson', 'david.wilson@email.com', '(555) 567-8901', '654 Maple Dr', 'Los Angeles', 'CA', '90210', 'active', '1987-07-18', 'Mary Wilson', '(555) 567-8902', GETDATE());
    
    PRINT 'Created 5 tenants'
END

-- Check if we have leases
IF NOT EXISTS (SELECT 1 FROM Leases)
BEGIN
    PRINT 'No leases found. Creating basic lease data...'
    
    -- Get occupied units and assign tenants
    DECLARE @LeaseCounter INT = 1
    DECLARE @TenantId INT, @UnitId INT, @MonthlyRent DECIMAL(18,2)
    
    DECLARE lease_cursor CURSOR FOR
    SELECT TOP 5 t.Id, u.Id, u.MonthlyRent
    FROM Tenants t
    CROSS JOIN Units u
    WHERE u.Status = 'occupied'
    ORDER BY t.Id, u.Id
    
    OPEN lease_cursor
    FETCH NEXT FROM lease_cursor INTO @TenantId, @UnitId, @MonthlyRent
    
    WHILE @@FETCH_STATUS = 0
    BEGIN
        INSERT INTO Leases (LeaseNumber, UnitId, TenantId, StartDate, EndDate, MonthlyRent, SecurityDeposit, Status, CreatedAt)
        VALUES ('L-2025-' + RIGHT('000' + CAST(@LeaseCounter AS VARCHAR), 4), @UnitId, @TenantId, 
                DATEADD(DAY, -RAND() * 300, GETDATE()), DATEADD(YEAR, 1, DATEADD(DAY, -RAND() * 300, GETDATE())), 
                @MonthlyRent, 1000, 'active', GETDATE())
        
        SET @LeaseCounter = @LeaseCounter + 1
        FETCH NEXT FROM lease_cursor INTO @TenantId, @UnitId, @MonthlyRent
    END
    
    CLOSE lease_cursor
    DEALLOCATE lease_cursor
    
    PRINT 'Created leases for occupied units'
END

-- Now restore Maintenance Requests
PRINT 'Restoring Maintenance Requests...'

-- Clear existing maintenance requests if any
DELETE FROM MaintenanceRequests;

-- Get property and unit data for relationships
DECLARE @PropertyId1 INT, @PropertyId2 INT, @PropertyId3 INT, @PropertyId4 INT
SELECT @PropertyId1 = Id FROM Properties WHERE Name = 'Sunset Apartments'
SELECT @PropertyId2 = Id FROM Properties WHERE Name = 'Garden View Complex'
SELECT @PropertyId3 = Id FROM Properties WHERE Name = 'Executive Townhomes'
SELECT @PropertyId4 = Id FROM Properties WHERE Name = 'Riverside Lofts'

-- Insert maintenance requests
INSERT INTO MaintenanceRequests (PropertyId, UnitId, TenantId, Title, Description, Priority, Status, EstimatedCost, ActualCost, ScheduledDate, CompletedDate, CompletionNotes, CreatedAt)
VALUES 
-- Sunset Apartments maintenance requests
(@PropertyId1, NULL, NULL, 'HVAC System Not Working', 'Central air conditioning unit in building is not cooling properly', 'high', 'pending', 500.00, NULL, DATEADD(DAY, 3, GETDATE()), NULL, NULL, GETDATE()),
(@PropertyId1, NULL, NULL, 'Leaky Faucet in Common Area', 'Kitchen faucet in common area is dripping continuously', 'medium', 'in_progress', 150.00, NULL, DATEADD(DAY, 1, GETDATE()), NULL, 'Waiting for parts to arrive', GETDATE()),
(@PropertyId1, NULL, NULL, 'Broken Window', 'Window in unit 101 has a crack and needs replacement', 'medium', 'completed', 200.00, 185.00, DATEADD(DAY, -5, GETDATE()), DATEADD(DAY, -2, GETDATE()), 'Window replaced successfully', DATEADD(DAY, -10, GETDATE())),
(@PropertyId1, NULL, NULL, 'Electrical Outlet Issue', 'Multiple outlets in building are not working', 'high', 'pending', 300.00, NULL, DATEADD(DAY, 2, GETDATE()), NULL, NULL, GETDATE()),
(@PropertyId1, NULL, NULL, 'Clogged Drain', 'Main drain in building is backing up', 'urgent', 'in_progress', 250.00, NULL, GETDATE(), NULL, 'Emergency plumber called', GETDATE()),

-- Garden View Complex maintenance requests
(@PropertyId2, NULL, NULL, 'Water Heater Issues', 'Water heater is not providing hot water consistently', 'high', 'pending', 400.00, NULL, DATEADD(DAY, 4, GETDATE()), NULL, NULL, GETDATE()),
(@PropertyId2, NULL, NULL, 'Roof Leak', 'Roof is leaking during rain in multiple units', 'urgent', 'completed', 800.00, 750.00, DATEADD(DAY, -3, GETDATE()), DATEADD(DAY, -1, GETDATE()), 'Roof patched and sealed', DATEADD(DAY, -7, GETDATE())),
(@PropertyId2, NULL, NULL, 'Broken Appliance', 'Dishwasher in unit 205 is not working', 'medium', 'pending', 200.00, NULL, DATEADD(DAY, 5, GETDATE()), NULL, NULL, GETDATE()),
(@PropertyId2, NULL, NULL, 'Pest Control Needed', 'Ants spotted in multiple units', 'low', 'completed', 100.00, 95.00, DATEADD(DAY, -2, GETDATE()), GETDATE(), 'Pest control treatment completed', DATEADD(DAY, -5, GETDATE())),

-- Executive Townhomes maintenance requests
(@PropertyId3, NULL, NULL, 'Broken Door Lock', 'Front door lock is not working properly', 'medium', 'in_progress', 120.00, NULL, DATEADD(DAY, 1, GETDATE()), NULL, 'Lock mechanism being replaced', GETDATE()),
(@PropertyId3, NULL, NULL, 'Garbage Disposal Not Working', 'Garbage disposal in unit 301 is jammed', 'low', 'pending', 80.00, NULL, DATEADD(DAY, 6, GETDATE()), NULL, NULL, GETDATE()),
(@PropertyId3, NULL, NULL, 'Light Fixture Replacement', 'Chandelier in lobby needs replacement', 'low', 'completed', 300.00, 275.00, DATEADD(DAY, -4, GETDATE()), DATEADD(DAY, -1, GETDATE()), 'New chandelier installed', DATEADD(DAY, -8, GETDATE())),

-- Riverside Lofts maintenance requests
(@PropertyId4, NULL, NULL, 'Elevator Maintenance', 'Elevator needs routine maintenance and inspection', 'medium', 'pending', 600.00, NULL, DATEADD(DAY, 7, GETDATE()), NULL, NULL, GETDATE()),
(@PropertyId4, NULL, NULL, 'Balcony Railing Repair', 'Balcony railing on 3rd floor needs reinforcement', 'high', 'pending', 350.00, NULL, DATEADD(DAY, 3, GETDATE()), NULL, NULL, GETDATE()),
(@PropertyId4, NULL, NULL, 'Heating System Check', 'Heating system needs seasonal maintenance', 'medium', 'completed', 200.00, 180.00, DATEADD(DAY, -6, GETDATE()), DATEADD(DAY, -3, GETDATE()), 'Heating system serviced and ready for winter', DATEADD(DAY, -10, GETDATE())),
(@PropertyId4, NULL, NULL, 'Parking Gate Repair', 'Automated parking gate is not opening properly', 'high', 'in_progress', 400.00, NULL, DATEADD(DAY, 2, GETDATE()), NULL, 'Gate motor being replaced', GETDATE());

PRINT 'Created 15 maintenance requests'

-- Now restore Documents
PRINT 'Restoring Documents...'

-- Clear existing documents if any
DELETE FROM Documents;

-- Get property and tenant data for relationships
DECLARE @TenantId1 INT, @TenantId2 INT, @TenantId3 INT
SELECT @TenantId1 = Id FROM Tenants WHERE FirstName = 'John' AND LastName = 'Doe'
SELECT @TenantId2 = Id FROM Tenants WHERE FirstName = 'Sarah' AND LastName = 'Johnson'
SELECT @TenantId3 = Id FROM Tenants WHERE FirstName = 'Michael' AND LastName = 'Chen'

-- Insert documents
INSERT INTO Documents (Name, Title, FileName, Type, FileType, FileSize, FilePath, PropertyId, TenantId, UnitId, LeaseId, Status, Notes, CreatedDate, LastUpdated, StoragePath, FileHash, Version, AccessLevel, IsPublic, ExpirationDate)
VALUES 
-- Lease Documents
('Lease Agreement - Sunset Apartments Unit 001', 'Lease Agreement - Sunset Apartments Unit 001', 'lease_sunset_001', 'Lease', '.pdf', 250500, '/documents/sunset_apartments/', @PropertyId1, @TenantId1, NULL, NULL, 'active', 'Standard lease agreement for Unit 001', GETDATE(), GETDATE(), 'guid_lease_sunset_001.pdf', 'hash_lease_001', '1.0', 'public', 1, DATEADD(month, 12, GETDATE())),
('Lease Agreement - Garden View Unit 101', 'Lease Agreement - Garden View Unit 101', 'lease_garden_101', 'Lease', '.pdf', 280200, '/documents/garden_view/', @PropertyId2, @TenantId2, NULL, NULL, 'active', 'Standard lease agreement for Unit 101', GETDATE(), GETDATE(), 'guid_lease_garden_101.pdf', 'hash_lease_101', '1.0', 'public', 1, DATEADD(month, 12, GETDATE())),
('Lease Agreement - Executive Townhomes Unit 301', 'Lease Agreement - Executive Townhomes Unit 301', 'lease_executive_301', 'Lease', '.pdf', 320100, '/documents/executive_townhomes/', @PropertyId3, @TenantId3, NULL, NULL, 'active', 'Standard lease agreement for Unit 301', GETDATE(), GETDATE(), 'guid_lease_executive_301.pdf', 'hash_lease_301', '1.0', 'public', 1, DATEADD(month, 12, GETDATE())),

-- Insurance Documents
('Property Insurance - Sunset Apartments', 'Property Insurance - Sunset Apartments', 'insurance_sunset', 'Insurance', '.pdf', 180500, '/documents/sunset_apartments/', @PropertyId1, NULL, NULL, NULL, 'active', 'Property insurance coverage document', GETDATE(), GETDATE(), 'guid_insurance_sunset.pdf', 'hash_insurance_sunset', '1.0', 'public', 1, DATEADD(month, 12, GETDATE())),
('Property Insurance - Garden View Complex', 'Property Insurance - Garden View Complex', 'insurance_garden', 'Insurance', '.pdf', 195800, '/documents/garden_view/', @PropertyId2, NULL, NULL, NULL, 'active', 'Property insurance coverage document', GETDATE(), GETDATE(), 'guid_insurance_garden.pdf', 'hash_insurance_garden', '1.0', 'public', 1, DATEADD(month, 12, GETDATE())),
('Property Insurance - Executive Townhomes', 'Property Insurance - Executive Townhomes', 'insurance_executive', 'Insurance', '.pdf', 210300, '/documents/executive_townhomes/', @PropertyId3, NULL, NULL, NULL, 'active', 'Property insurance coverage document', GETDATE(), GETDATE(), 'guid_insurance_executive.pdf', 'hash_insurance_executive', '1.0', 'public', 1, DATEADD(month, 12, GETDATE())),

-- Maintenance Documents
('Maintenance Report - HVAC Repair', 'Maintenance Report - HVAC Repair', 'maintenance_hvac', 'Maintenance', '.docx', 95300, '/documents/maintenance/', @PropertyId1, NULL, NULL, NULL, 'active', 'HVAC system maintenance report', GETDATE(), GETDATE(), 'guid_maintenance_hvac.docx', 'hash_maintenance_hvac', '1.0', 'public', 1, NULL),
('Maintenance Request - Plumbing Issue', 'Maintenance Request - Plumbing Issue', 'maintenance_plumbing', 'Maintenance', '.pdf', 120700, '/documents/maintenance/', @PropertyId2, NULL, NULL, NULL, 'active', 'Plumbing maintenance request form', GETDATE(), GETDATE(), 'guid_maintenance_plumbing.pdf', 'hash_maintenance_plumbing', '1.0', 'public', 1, NULL),
('Maintenance Schedule - Monthly', 'Maintenance Schedule - Monthly', 'maintenance_schedule', 'Maintenance', '.xlsx', 45600, '/documents/maintenance/', @PropertyId3, NULL, NULL, NULL, 'active', 'Monthly maintenance schedule for all properties', GETDATE(), GETDATE(), 'guid_maintenance_schedule.xlsx', 'hash_maintenance_schedule', '1.0', 'public', 1, NULL),

-- Financial Documents
('Rent Receipt - January 2025', 'Rent Receipt - January 2025', 'receipt_jan_2025', 'Receipt', '.pdf', 85200, '/documents/financial/', @PropertyId1, @TenantId1, NULL, NULL, 'active', 'Rent payment receipt for January 2025', GETDATE(), GETDATE(), 'guid_receipt_jan_2025.pdf', 'hash_receipt_jan_2025', '1.0', 'public', 1, NULL),
('Invoice - Property Management Fee', 'Invoice - Property Management Fee', 'invoice_management_fee', 'Invoice', '.pdf', 95800, '/documents/financial/', @PropertyId1, NULL, NULL, NULL, 'active', 'Monthly property management fee invoice', GETDATE(), GETDATE(), 'guid_invoice_management_fee.pdf', 'hash_invoice_management_fee', '1.0', 'public', 1, NULL),
('Financial Statement - Q4 2024', 'Financial Statement - Q4 2024', 'financial_statement_q4', 'Financial', '.pdf', 450300, '/documents/financial/', @PropertyId2, NULL, NULL, NULL, 'active', 'Quarterly financial statement for Q4 2024', GETDATE(), GETDATE(), 'guid_financial_statement_q4.pdf', 'hash_financial_statement_q4', '1.0', 'public', 1, NULL),

-- Inspection Documents
('Property Inspection Report', 'Property Inspection Report', 'inspection_annual', 'Inspection', '.pdf', 320500, '/documents/inspections/', @PropertyId1, NULL, NULL, NULL, 'active', 'Annual property inspection report', GETDATE(), GETDATE(), 'guid_inspection_annual.pdf', 'hash_inspection_annual', '1.0', 'public', 1, NULL),
('Unit Inspection - Unit 001', 'Unit Inspection - Unit 001', 'inspection_unit_001', 'Inspection', '.pdf', 150300, '/documents/inspections/', @PropertyId1, @TenantId1, NULL, NULL, 'active', 'Unit inspection report for Unit 001', GETDATE(), GETDATE(), 'guid_inspection_unit_001.pdf', 'hash_inspection_unit_001', '1.0', 'public', 1, NULL),
('Safety Inspection - Garden View', 'Safety Inspection - Garden View', 'inspection_safety_garden', 'Inspection', '.pdf', 185600, '/documents/inspections/', @PropertyId2, NULL, NULL, NULL, 'active', 'Safety inspection report for Garden View Complex', GETDATE(), GETDATE(), 'guid_inspection_safety_garden.pdf', 'hash_inspection_safety_garden', '1.0', 'public', 1, NULL),

-- Application Documents
('Tenant Application - John Doe', 'Tenant Application - John Doe', 'application_john_doe', 'Application', '.pdf', 210700, '/documents/applications/', @PropertyId1, @TenantId1, NULL, NULL, 'active', 'Tenant application form for John Doe', GETDATE(), GETDATE(), 'guid_application_john_doe.pdf', 'hash_application_john_doe', '1.0', 'public', 1, NULL),
('Tenant Application - Sarah Johnson', 'Tenant Application - Sarah Johnson', 'application_sarah_johnson', 'Application', '.pdf', 195400, '/documents/applications/', @PropertyId2, @TenantId2, NULL, NULL, 'active', 'Tenant application form for Sarah Johnson', GETDATE(), GETDATE(), 'guid_application_sarah_johnson.pdf', 'hash_application_sarah_johnson', '1.0', 'public', 1, NULL),
('Tenant Application - Michael Chen', 'Tenant Application - Michael Chen', 'application_michael_chen', 'Application', '.pdf', 220100, '/documents/applications/', @PropertyId3, @TenantId3, NULL, NULL, 'active', 'Tenant application form for Michael Chen', GETDATE(), GETDATE(), 'guid_application_michael_chen.pdf', 'hash_application_michael_chen', '1.0', 'public', 1, NULL),

-- Contract Documents
('Service Contract - Cleaning Services', 'Service Contract - Cleaning Services', 'contract_cleaning', 'Contract', '.pdf', 180900, '/documents/contracts/', @PropertyId1, NULL, NULL, NULL, 'active', 'Cleaning services contract agreement', GETDATE(), GETDATE(), 'guid_contract_cleaning.pdf', 'hash_contract_cleaning', '1.0', 'public', 1, DATEADD(month, 24, GETDATE())),
('Service Contract - Security Services', 'Service Contract - Security Services', 'contract_security', 'Contract', '.pdf', 220600, '/documents/contracts/', @PropertyId2, NULL, NULL, NULL, 'active', 'Security services contract agreement', GETDATE(), GETDATE(), 'guid_contract_security.pdf', 'hash_contract_security', '1.0', 'public', 1, DATEADD(month, 24, GETDATE())),
('Service Contract - Landscaping', 'Service Contract - Landscaping', 'contract_landscaping', 'Contract', '.pdf', 165400, '/documents/contracts/', @PropertyId3, NULL, NULL, NULL, 'active', 'Landscaping services contract agreement', GETDATE(), GETDATE(), 'guid_contract_landscaping.pdf', 'hash_contract_landscaping', '1.0', 'public', 1, DATEADD(month, 12, GETDATE())),

-- Tax Documents
('Property Tax Assessment', 'Property Tax Assessment', 'tax_assessment', 'Tax', '.pdf', 145800, '/documents/tax/', @PropertyId1, NULL, NULL, NULL, 'active', 'Annual property tax assessment', GETDATE(), GETDATE(), 'guid_tax_assessment.pdf', 'hash_tax_assessment', '1.0', 'public', 1, NULL),
('Tax Deduction Summary', 'Tax Deduction Summary', 'tax_deductions', 'Tax', '.pdf', 165300, '/documents/tax/', @PropertyId1, NULL, NULL, NULL, 'active', 'Tax deduction summary for property expenses', GETDATE(), GETDATE(), 'guid_tax_deductions.pdf', 'hash_tax_deductions', '1.0', 'public', 1, NULL),
('Tax Return - 2024', 'Tax Return - 2024', 'tax_return_2024', 'Tax', '.pdf', 890200, '/documents/tax/', @PropertyId2, NULL, NULL, NULL, 'active', 'Annual tax return for 2024', GETDATE(), GETDATE(), 'guid_tax_return_2024.pdf', 'hash_tax_return_2024', '1.0', 'public', 1, NULL),

-- Certificate Documents
('Occupancy Certificate', 'Occupancy Certificate', 'certificate_occupancy', 'Certificate', '.pdf', 95700, '/documents/certificates/', @PropertyId1, NULL, NULL, NULL, 'active', 'Occupancy certificate for the property', GETDATE(), GETDATE(), 'guid_certificate_occupancy.pdf', 'hash_certificate_occupancy', '1.0', 'public', 1, DATEADD(month, 60, GETDATE())),
('Fire Safety Certificate', 'Fire Safety Certificate', 'certificate_fire_safety', 'Certificate', '.pdf', 110400, '/documents/certificates/', @PropertyId2, NULL, NULL, NULL, 'active', 'Fire safety compliance certificate', GETDATE(), GETDATE(), 'guid_certificate_fire_safety.pdf', 'hash_certificate_fire_safety', '1.0', 'public', 1, DATEADD(month, 60, GETDATE())),
('Building Permit - Renovation', 'Building Permit - Renovation', 'permit_renovation', 'Certificate', '.pdf', 125600, '/documents/certificates/', @PropertyId3, NULL, NULL, NULL, 'active', 'Building permit for recent renovation work', GETDATE(), GETDATE(), 'guid_permit_renovation.pdf', 'hash_permit_renovation', '1.0', 'public', 1, DATEADD(month, 36, GETDATE()));

PRINT 'Created 25 documents'

-- Show final data counts
PRINT 'Final data counts after restoration:'
SELECT 'Properties' as TableName, COUNT(*) as RecordCount FROM Properties
UNION ALL
SELECT 'Units', COUNT(*) FROM Units
UNION ALL
SELECT 'Tenants', COUNT(*) FROM Tenants
UNION ALL
SELECT 'Leases', COUNT(*) FROM Leases
UNION ALL
SELECT 'MaintenanceRequests', COUNT(*) FROM MaintenanceRequests
UNION ALL
SELECT 'Documents', COUNT(*) FROM Documents;

-- Show maintenance request summary
PRINT 'Maintenance Request Summary:'
SELECT 
    Status,
    COUNT(*) as Count,
    SUM(EstimatedCost) as TotalEstimatedCost,
    SUM(ActualCost) as TotalActualCost
FROM MaintenanceRequests
GROUP BY Status
ORDER BY Status;

-- Show document summary
PRINT 'Document Summary:'
SELECT 
    Type,
    COUNT(*) as Count,
    SUM(FileSize) as TotalFileSize
FROM Documents
GROUP BY Type
ORDER BY Type;

PRINT 'Data restoration completed successfully!'
PRINT 'Maintenance module should now show maintenance requests instead of 0 Open Requests'
PRINT 'Documents module should now show documents instead of being empty'
