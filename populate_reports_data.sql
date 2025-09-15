-- Populate ReportsData table with sample data for testing
-- This script creates sample aggregated data for the reports module

-- Clear existing data
DELETE FROM ReportsData;

-- Insert sample data for the last 12 months
DECLARE @StartDate DATE = DATEADD(MONTH, -11, GETDATE());
DECLARE @CurrentDate DATE = @StartDate;
DECLARE @PropertyId INT = 1;
DECLARE @PropertyName NVARCHAR(255) = 'Sample Property';

WHILE @CurrentDate <= GETDATE()
BEGIN
    -- Calculate month and year
    DECLARE @Year INT = YEAR(@CurrentDate);
    DECLARE @Month INT = MONTH(@CurrentDate);
    DECLARE @Quarter INT = CASE 
        WHEN @Month <= 3 THEN 1
        WHEN @Month <= 6 THEN 2
        WHEN @Month <= 9 THEN 3
        ELSE 4
    END;
    
    -- Generate realistic sample data
    DECLARE @MonthlyRevenue DECIMAL(18,2) = 50000 + (RAND() * 20000); -- $50k-$70k
    DECLARE @TotalUnits INT = 20 + (RAND() * 10); -- 20-30 units
    DECLARE @OccupiedUnits INT = @TotalUnits - (RAND() * 5); -- 0-5 vacant
    DECLARE @OccupancyRate DECIMAL(5,2) = (@OccupiedUnits * 100.0) / @TotalUnits;
    DECLARE @MaintenanceCosts DECIMAL(18,2) = 5000 + (RAND() * 3000); -- $5k-$8k
    DECLARE @NetIncome DECIMAL(18,2) = @MonthlyRevenue - @MaintenanceCosts;
    
    INSERT INTO ReportsData (
        ReportDate, ReportYear, ReportMonth, ReportQuarter,
        PropertyId, PropertyName, PropertyType, PropertyCity, PropertyState,
        TotalRevenue, MonthlyRevenue, OutstandingPayments, MaintenanceCosts, NetIncome,
        RevenueGrowth, TotalUnits, OccupiedUnits, VacantUnits, OccupancyRate, VacancyRate,
        TotalTenants, ActiveTenants, InactiveTenants, NewTenants, DepartedTenants,
        AverageTenancyDuration, PaymentComplianceRate,
        TotalMaintenanceRequests, CompletedRequests, PendingRequests, InProgressRequests, UrgentRequests,
        AverageCompletionTime, TotalEstimatedCost, TotalActualCost,
        RevenuePerUnit, RevenuePerSquareFoot, MaintenanceCostPerUnit,
        CreatedAt, UpdatedAt
    ) VALUES (
        @CurrentDate, @Year, @Month, @Quarter,
        @PropertyId, @PropertyName, 'Apartment', 'Sample City', 'Sample State',
        @MonthlyRevenue * 12, @MonthlyRevenue, 2000 + (RAND() * 3000), @MaintenanceCosts, @NetIncome,
        5.0 + (RAND() * 10), @TotalUnits, @OccupiedUnits, @TotalUnits - @OccupiedUnits, @OccupancyRate, 100 - @OccupancyRate,
        @OccupiedUnits + (RAND() * 5), @OccupiedUnits, (RAND() * 3), (RAND() * 2), (RAND() * 2),
        18.0 + (RAND() * 12), 85.0 + (RAND() * 10),
        10 + (RAND() * 15), 8 + (RAND() * 10), 2 + (RAND() * 5), 1 + (RAND() * 3), (RAND() * 2),
        3.0 + (RAND() * 7), @MaintenanceCosts * 0.8, @MaintenanceCosts,
        @MonthlyRevenue / @TotalUnits, @MonthlyRevenue / (@TotalUnits * 800), @MaintenanceCosts / @TotalUnits,
        GETUTCDATE(), GETUTCDATE()
    );
    
    -- Move to next month
    SET @CurrentDate = DATEADD(MONTH, 1, @CurrentDate);
END;

-- Insert data for a second property
SET @PropertyId = 2;
SET @PropertyName = 'Downtown Complex';
SET @CurrentDate = @StartDate;

WHILE @CurrentDate <= GETDATE()
BEGIN
    DECLARE @Year2 INT = YEAR(@CurrentDate);
    DECLARE @Month2 INT = MONTH(@CurrentDate);
    DECLARE @Quarter2 INT = CASE 
        WHEN @Month2 <= 3 THEN 1
        WHEN @Month2 <= 6 THEN 2
        WHEN @Month2 <= 9 THEN 3
        ELSE 4
    END;
    
    DECLARE @MonthlyRevenue2 DECIMAL(18,2) = 75000 + (RAND() * 25000); -- $75k-$100k
    DECLARE @TotalUnits2 INT = 35 + (RAND() * 15); -- 35-50 units
    DECLARE @OccupiedUnits2 INT = @TotalUnits2 - (RAND() * 8); -- 0-8 vacant
    DECLARE @OccupancyRate2 DECIMAL(5,2) = (@OccupiedUnits2 * 100.0) / @TotalUnits2;
    DECLARE @MaintenanceCosts2 DECIMAL(18,2) = 8000 + (RAND() * 4000); -- $8k-$12k
    DECLARE @NetIncome2 DECIMAL(18,2) = @MonthlyRevenue2 - @MaintenanceCosts2;
    
    INSERT INTO ReportsData (
        ReportDate, ReportYear, ReportMonth, ReportQuarter,
        PropertyId, PropertyName, PropertyType, PropertyCity, PropertyState,
        TotalRevenue, MonthlyRevenue, OutstandingPayments, MaintenanceCosts, NetIncome,
        RevenueGrowth, TotalUnits, OccupiedUnits, VacantUnits, OccupancyRate, VacancyRate,
        TotalTenants, ActiveTenants, InactiveTenants, NewTenants, DepartedTenants,
        AverageTenancyDuration, PaymentComplianceRate,
        TotalMaintenanceRequests, CompletedRequests, PendingRequests, InProgressRequests, UrgentRequests,
        AverageCompletionTime, TotalEstimatedCost, TotalActualCost,
        RevenuePerUnit, RevenuePerSquareFoot, MaintenanceCostPerUnit,
        CreatedAt, UpdatedAt
    ) VALUES (
        @CurrentDate, @Year2, @Month2, @Quarter2,
        @PropertyId, @PropertyName, 'Commercial', 'Downtown', 'Sample State',
        @MonthlyRevenue2 * 12, @MonthlyRevenue2, 3000 + (RAND() * 5000), @MaintenanceCosts2, @NetIncome2,
        8.0 + (RAND() * 12), @TotalUnits2, @OccupiedUnits2, @TotalUnits2 - @OccupiedUnits2, @OccupancyRate2, 100 - @OccupancyRate2,
        @OccupiedUnits2 + (RAND() * 8), @OccupiedUnits2, (RAND() * 5), (RAND() * 3), (RAND() * 3),
        24.0 + (RAND() * 18), 90.0 + (RAND() * 8),
        15 + (RAND() * 20), 12 + (RAND() * 15), 3 + (RAND() * 8), 2 + (RAND() * 5), (RAND() * 3),
        2.0 + (RAND() * 5), @MaintenanceCosts2 * 0.85, @MaintenanceCosts2,
        @MonthlyRevenue2 / @TotalUnits2, @MonthlyRevenue2 / (@TotalUnits2 * 1000), @MaintenanceCosts2 / @TotalUnits2,
        GETUTCDATE(), GETUTCDATE()
    );
    
    SET @CurrentDate = DATEADD(MONTH, 1, @CurrentDate);
END;

-- Show summary
SELECT 
    COUNT(*) as TotalRecords,
    MIN(ReportDate) as EarliestDate,
    MAX(ReportDate) as LatestDate,
    COUNT(DISTINCT PropertyId) as UniqueProperties
FROM ReportsData;

PRINT 'ReportsData table populated with sample data successfully!';
