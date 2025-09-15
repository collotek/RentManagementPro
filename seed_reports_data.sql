-- Seed data for Reports Module Testing
-- This script creates comprehensive test data for all report types

-- First, let's ensure we have some properties
INSERT INTO Properties (Name, Address, City, State, ZipCode, PropertyType, TotalUnits, OccupiedUnits, PropertyValue, CreatedAt, UpdatedAt)
VALUES
('Sunset Apartments', '123 Sunset Blvd', 'Los Angeles', 'CA', '90210', 'Apartment', 24, 20, 2500000.00, GETUTCDATE(), GETUTCDATE()),
('Garden View Complex', '456 Garden St', 'San Francisco', 'CA', '94102', 'Apartment', 36, 32, 4200000.00, GETUTCDATE(), GETUTCDATE()),
('Executive Townhomes', '789 Executive Dr', 'San Diego', 'CA', '92101', 'Townhouse', 12, 10, 1800000.00, GETUTCDATE(), GETUTCDATE()),
('Riverside Lofts', '321 Riverside Ave', 'Oakland', 'CA', '94607', 'Loft', 18, 15, 2200000.00, GETUTCDATE(), GETUTCDATE()),
('Mountain View Estates', '654 Mountain Rd', 'San Jose', 'CA', '95110', 'Condo', 30, 28, 3600000.00, GETUTCDATE(), GETUTCDATE());

-- Create some units for each property
INSERT INTO Units (PropertyId, UnitNumber, Bedrooms, Bathrooms, SquareFootage, MonthlyRent, Status, CreatedAt, UpdatedAt)
VALUES
-- Sunset Apartments (24 units)
(1, '101', 1, 1, 750, 2200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '102', 1, 1, 750, 2200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '103', 2, 1, 950, 2800.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '104', 2, 1, 950, 2800.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '201', 1, 1, 750, 2200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '202', 1, 1, 750, 2200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '203', 2, 1, 950, 2800.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '204', 2, 1, 950, 2800.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '301', 1, 1, 750, 2200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '302', 1, 1, 750, 2200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '303', 2, 1, 950, 2800.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '304', 2, 1, 950, 2800.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '401', 1, 1, 750, 2200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '402', 1, 1, 750, 2200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '403', 2, 1, 950, 2800.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '404', 2, 1, 950, 2800.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '501', 1, 1, 750, 2200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '502', 1, 1, 750, 2200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '503', 2, 1, 950, 2800.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '504', 2, 1, 950, 2800.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '601', 1, 1, 750, 2200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '602', 1, 1, 750, 2200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '603', 2, 1, 950, 2800.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(1, '604', 2, 1, 950, 2800.00, 'occupied', GETUTCDATE(), GETUTCDATE()),

-- Garden View Complex (36 units)
(2, 'A101', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'A102', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'A103', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'A104', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'A201', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'A202', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'A203', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'A204', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'B101', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'B102', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'B103', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'B104', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'B201', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'B202', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'B203', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'B204', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'C101', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'C102', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'C103', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'C104', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'C201', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'C202', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'C203', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'C204', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'D101', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'D102', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'D103', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'D104', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'D201', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'D202', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'D203', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'D204', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'E101', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'E102', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'E103', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'E104', 2, 2, 1100, 3200.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'E201', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(2, 'E202', 1, 1, 800, 2400.00, 'occupied', GETUTCDATE(), GETUTCDATE());

-- Create tenants
INSERT INTO Tenants (FirstName, LastName, Email, Phone, DateOfBirth, EmergencyContact, EmergencyPhone, Status, CreatedAt, UpdatedAt)
VALUES
('John', 'Smith', 'john.smith@email.com', '555-0101', '1985-03-15', 'Jane Smith', '555-0102', 'active', GETUTCDATE(), GETUTCDATE()),
('Sarah', 'Johnson', 'sarah.johnson@email.com', '555-0201', '1990-07-22', 'Mike Johnson', '555-0202', 'active', GETUTCDATE(), GETUTCDATE()),
('Michael', 'Brown', 'michael.brown@email.com', '555-0301', '1988-11-08', 'Lisa Brown', '555-0302', 'active', GETUTCDATE(), GETUTCDATE()),
('Emily', 'Davis', 'emily.davis@email.com', '555-0401', '1992-04-12', 'Robert Davis', '555-0402', 'active', GETUTCDATE(), GETUTCDATE()),
('David', 'Wilson', 'david.wilson@email.com', '555-0501', '1987-09-30', 'Mary Wilson', '555-0502', 'active', GETUTCDATE(), GETUTCDATE()),
('Jessica', 'Miller', 'jessica.miller@email.com', '555-0601', '1991-12-05', 'Tom Miller', '555-0602', 'active', GETUTCDATE(), GETUTCDATE()),
('Christopher', 'Garcia', 'chris.garcia@email.com', '555-0701', '1986-06-18', 'Maria Garcia', '555-0702', 'active', GETUTCDATE(), GETUTCDATE()),
('Amanda', 'Martinez', 'amanda.martinez@email.com', '555-0801', '1989-01-25', 'Carlos Martinez', '555-0802', 'active', GETUTCDATE(), GETUTCDATE()),
('James', 'Anderson', 'james.anderson@email.com', '555-0901', '1984-08-14', 'Susan Anderson', '555-0902', 'active', GETUTCDATE(), GETUTCDATE()),
('Jennifer', 'Taylor', 'jennifer.taylor@email.com', '555-1001', '1993-02-28', 'Mark Taylor', '555-1002', 'active', GETUTCDATE(), GETUTCDATE());

-- Create leases
INSERT INTO Leases (TenantId, PropertyId, UnitId, StartDate, EndDate, MonthlyRent, SecurityDeposit, Status, CreatedAt, UpdatedAt)
VALUES
(1, 1, 1, '2024-01-01', '2024-12-31', 2200.00, 2200.00, 'active', GETUTCDATE(), GETUTCDATE()),
(2, 1, 2, '2024-02-01', '2025-01-31', 2200.00, 2200.00, 'active', GETUTCDATE(), GETUTCDATE()),
(3, 1, 3, '2024-03-01', '2025-02-28', 2800.00, 2800.00, 'active', GETUTCDATE(), GETUTCDATE()),
(4, 1, 4, '2024-04-01', '2025-03-31', 2800.00, 2800.00, 'active', GETUTCDATE(), GETUTCDATE()),
(5, 2, 25, '2024-01-15', '2024-12-15', 2400.00, 2400.00, 'active', GETUTCDATE(), GETUTCDATE()),
(6, 2, 26, '2024-02-15', '2025-01-15', 2400.00, 2400.00, 'active', GETUTCDATE(), GETUTCDATE()),
(7, 2, 27, '2024-03-15', '2025-02-15', 3200.00, 3200.00, 'active', GETUTCDATE(), GETUTCDATE()),
(8, 2, 28, '2024-04-15', '2025-03-15', 3200.00, 3200.00, 'active', GETUTCDATE(), GETUTCDATE()),
(9, 3, 49, '2024-01-01', '2024-12-31', 3500.00, 3500.00, 'active', GETUTCDATE(), GETUTCDATE()),
(10, 3, 50, '2024-02-01', '2025-01-31', 3500.00, 3500.00, 'active', GETUTCDATE(), GETUTCDATE());

-- Create comprehensive payment data for the last 12 months
-- This will provide rich data for financial reports
INSERT INTO Payments (TenantId, PropertyId, UnitId, LeaseId, Amount, DueDate, PaidDate, Status, PaymentMethod, Description, CreatedAt, UpdatedAt)
SELECT 
    t.Id as TenantId,
    l.PropertyId,
    l.UnitId,
    l.Id as LeaseId,
    l.MonthlyRent as Amount,
    DATEADD(MONTH, m.month_offset, l.StartDate) as DueDate,
    CASE 
        WHEN m.month_offset <= DATEDIFF(MONTH, l.StartDate, GETUTCDATE()) 
        THEN DATEADD(DAY, CAST(RAND() * 5 AS INT), DATEADD(MONTH, m.month_offset, l.StartDate))
        ELSE NULL
    END as PaidDate,
    CASE 
        WHEN m.month_offset <= DATEDIFF(MONTH, l.StartDate, GETUTCDATE()) 
        THEN CASE 
            WHEN RAND() > 0.1 THEN 'completed'
            WHEN RAND() > 0.05 THEN 'pending'
            ELSE 'overdue'
        END
        ELSE 'pending'
    END as Status,
    CASE 
        WHEN RAND() > 0.7 THEN 'bank_transfer'
        WHEN RAND() > 0.4 THEN 'credit_card'
        ELSE 'check'
    END as PaymentMethod,
    'Monthly Rent Payment' as Description,
    GETUTCDATE() as CreatedAt,
    GETUTCDATE() as UpdatedAt
FROM Leases l
CROSS JOIN Tenants t
CROSS JOIN (
    SELECT 0 as month_offset UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL 
    SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11
) m
WHERE l.TenantId = t.Id
AND l.Status = 'active'
AND DATEADD(MONTH, m.month_offset, l.StartDate) <= l.EndDate;

-- Create maintenance requests with varied data
INSERT INTO MaintenanceRequests (PropertyId, UnitId, TenantId, Title, Description, Priority, Status, EstimatedCost, ActualCost, RequestedDate, ScheduledDate, CompletedDate, CreatedAt, UpdatedAt)
VALUES
-- High priority completed requests
(1, 1, 1, 'HVAC System Repair', 'Air conditioning not working properly', 'high', 'completed', 500.00, 475.00, '2024-01-15', '2024-01-16', '2024-01-18', GETUTCDATE(), GETUTCDATE()),
(1, 2, 2, 'Plumbing Emergency', 'Water leak in kitchen', 'urgent', 'completed', 300.00, 285.00, '2024-02-10', '2024-02-10', '2024-02-11', GETUTCDATE(), GETUTCDATE()),
(2, 25, 5, 'Electrical Issue', 'Power outlet not working', 'medium', 'completed', 200.00, 195.00, '2024-03-05', '2024-03-07', '2024-03-08', GETUTCDATE(), GETUTCDATE()),
(2, 26, 6, 'Appliance Repair', 'Dishwasher not draining', 'medium', 'completed', 150.00, 140.00, '2024-04-12', '2024-04-15', '2024-04-16', GETUTCDATE(), GETUTCDATE()),
(3, 49, 9, 'Window Replacement', 'Broken window in living room', 'high', 'completed', 400.00, 385.00, '2024-05-20', '2024-05-22', '2024-05-24', GETUTCDATE(), GETUTCDATE()),

-- Pending requests
(1, 3, 3, 'Carpet Cleaning', 'Deep clean carpets in unit', 'low', 'pending', 100.00, NULL, '2024-06-01', '2024-06-05', NULL, GETUTCDATE(), GETUTCDATE()),
(2, 27, 7, 'Paint Touch-up', 'Minor paint repairs needed', 'low', 'pending', 75.00, NULL, '2024-06-10', '2024-06-12', NULL, GETUTCDATE(), GETUTCDATE()),
(3, 50, 10, 'Door Lock Repair', 'Front door lock sticking', 'medium', 'pending', 120.00, NULL, '2024-06-15', '2024-06-18', NULL, GETUTCDATE(), GETUTCDATE()),

-- In progress requests
(1, 4, 4, 'Kitchen Renovation', 'Update kitchen cabinets and countertops', 'high', 'in_progress', 2000.00, NULL, '2024-06-01', '2024-06-03', NULL, GETUTCDATE(), GETUTCDATE()),
(2, 28, 8, 'Bathroom Remodel', 'Complete bathroom renovation', 'high', 'in_progress', 3500.00, NULL, '2024-05-15', '2024-05-20', NULL, GETUTCDATE(), GETUTCDATE()),

-- More completed requests for better analytics
(1, 5, 1, 'Light Fixture Replacement', 'Replace broken ceiling light', 'low', 'completed', 80.00, 75.00, '2024-01-25', '2024-01-26', '2024-01-27', GETUTCDATE(), GETUTCDATE()),
(1, 6, 2, 'Garbage Disposal Repair', 'Fix garbage disposal unit', 'medium', 'completed', 120.00, 115.00, '2024-02-15', '2024-02-16', '2024-02-17', GETUTCDATE(), GETUTCDATE()),
(2, 29, 5, 'Heating System Check', 'Annual heating system maintenance', 'medium', 'completed', 200.00, 190.00, '2024-03-10', '2024-03-12', '2024-03-13', GETUTCDATE(), GETUTCDATE()),
(2, 30, 6, 'Smoke Detector Replacement', 'Replace all smoke detectors', 'low', 'completed', 60.00, 55.00, '2024-04-05', '2024-04-06', '2024-04-07', GETUTCDATE(), GETUTCDATE()),
(3, 51, 9, 'Balcony Rail Repair', 'Fix loose balcony railing', 'high', 'completed', 300.00, 285.00, '2024-05-10', '2024-05-12', '2024-05-14', GETUTCDATE(), GETUTCDATE()),
(3, 52, 10, 'Carpet Installation', 'Install new carpet in bedroom', 'medium', 'completed', 400.00, 380.00, '2024-06-01', '2024-06-03', '2024-06-05', GETUTCDATE(), GETUTCDATE());

-- Create some additional properties and units for better data diversity
INSERT INTO Properties (Name, Address, City, State, ZipCode, PropertyType, TotalUnits, OccupiedUnits, PropertyValue, CreatedAt, UpdatedAt)
VALUES
('Downtown Plaza', '100 Main St', 'Los Angeles', 'CA', '90211', 'Commercial', 8, 6, 5000000.00, GETUTCDATE(), GETUTCDATE()),
('Lakeside Villas', '200 Lake Dr', 'San Francisco', 'CA', '94103', 'Villa', 6, 5, 3200000.00, GETUTCDATE(), GETUTCDATE());

-- Add more units for the new properties
INSERT INTO Units (PropertyId, UnitNumber, Bedrooms, Bathrooms, SquareFootage, MonthlyRent, Status, CreatedAt, UpdatedAt)
VALUES
-- Downtown Plaza (8 units)
(6, '101', 2, 2, 1200, 3500.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(6, '102', 2, 2, 1200, 3500.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(6, '201', 2, 2, 1200, 3500.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(6, '202', 2, 2, 1200, 3500.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(6, '301', 2, 2, 1200, 3500.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(6, '302', 2, 2, 1200, 3500.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(6, '401', 2, 2, 1200, 3500.00, 'vacant', GETUTCDATE(), GETUTCDATE()),
(6, '402', 2, 2, 1200, 3500.00, 'vacant', GETUTCDATE(), GETUTCDATE()),

-- Lakeside Villas (6 units)
(7, 'Villa A', 3, 2, 1800, 4500.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(7, 'Villa B', 3, 2, 1800, 4500.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(7, 'Villa C', 3, 2, 1800, 4500.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(7, 'Villa D', 3, 2, 1800, 4500.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(7, 'Villa E', 3, 2, 1800, 4500.00, 'occupied', GETUTCDATE(), GETUTCDATE()),
(7, 'Villa F', 3, 2, 1800, 4500.00, 'vacant', GETUTCDATE(), GETUTCDATE());

-- Update property occupied units count
UPDATE Properties 
SET OccupiedUnits = (
    SELECT COUNT(*) 
    FROM Units 
    WHERE Units.PropertyId = Properties.Id 
    AND Units.Status = 'occupied'
);

PRINT 'Reports seed data created successfully!';
PRINT 'Created:';
PRINT '- 7 Properties with varied property types and values';
PRINT '- 50+ Units with different configurations and rent amounts';
PRINT '- 10 Tenants with active status';
PRINT '- 10 Active leases';
PRINT '- 120+ Payment records spanning 12 months';
PRINT '- 15+ Maintenance requests with varied priorities and statuses';
PRINT '';
PRINT 'This data will provide rich analytics for all report types.';
