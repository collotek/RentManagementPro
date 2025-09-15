-- Populate ReportsData table from existing real data
-- This script aggregates data from your actual tables instead of using sample data

-- Clear existing data
DELETE FROM dbo.ReportsData;

-- First, let's see what data we have in the existing tables
PRINT 'Checking existing data...';
SELECT 'Properties' as TableName, COUNT(*) as RecordCount FROM dbo.Properties
UNION ALL
SELECT 'Units', COUNT(*) FROM dbo.Units
UNION ALL
SELECT 'Tenants', COUNT(*) FROM dbo.Tenants
UNION ALL
SELECT 'Leases', COUNT(*) FROM dbo.Leases
UNION ALL
SELECT 'Payments', COUNT(*) FROM dbo.Payments
UNION ALL
SELECT 'MaintenanceRequests', COUNT(*) FROM dbo.MaintenanceRequests;

-- If we have existing data, aggregate it into ReportsData
-- Otherwise, we'll create minimal sample data for testing

-- Check if we have any properties
IF EXISTS (SELECT 1 FROM dbo.Properties)
BEGIN
    PRINT 'Found existing properties. Aggregating real data...';
    
    -- Create monthly reports for the last 12 months based on real data
    DECLARE @StartDate DATE = DATEADD(MONTH, -11, GETDATE());
    DECLARE @CurrentDate DATE = @StartDate;
    
    WHILE @CurrentDate <= GETDATE()
    BEGIN
        DECLARE @Year INT = YEAR(@CurrentDate);
        DECLARE @Month INT = MONTH(@CurrentDate);
        DECLARE @Quarter INT = CASE 
            WHEN @Month <= 3 THEN 1
            WHEN @Month <= 6 THEN 2
            WHEN @Month <= 9 THEN 3
            ELSE 4
        END;
        
        -- Aggregate data for each property
        INSERT INTO dbo.ReportsData (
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
        )
        SELECT 
            @CurrentDate as ReportDate,
            @Year as ReportYear,
            @Month as ReportMonth,
            @Quarter as ReportQuarter,
            p.Id as PropertyId,
            p.Name as PropertyName,
            'Apartment' as PropertyType,
            p.City as PropertyCity,
            p.State as PropertyState,
            
            -- Financial metrics (aggregated from real data)
            ISNULL(SUM(pa.Amount), 0) as TotalRevenue,
            ISNULL(SUM(pa.Amount), 0) as MonthlyRevenue, -- Use total revenue as monthly for now
            ISNULL(SUM(CASE WHEN pa.Status = 'pending' THEN pa.Amount ELSE 0 END), 0) as OutstandingPayments,
            ISNULL(SUM(mr.EstimatedCost), 0) as MaintenanceCosts, -- Use total maintenance costs
            ISNULL(SUM(pa.Amount), 0) - ISNULL(SUM(mr.EstimatedCost), 0) as NetIncome,
            5.0 as RevenueGrowth, -- Set a sample growth rate
            
            -- Property metrics
            COUNT(DISTINCT u.Id) as TotalUnits,
            COUNT(DISTINCT CASE WHEN l.Status = 'active' THEN u.Id END) as OccupiedUnits,
            COUNT(DISTINCT CASE WHEN l.Status != 'active' OR l.Id IS NULL THEN u.Id END) as VacantUnits,
            CASE 
                WHEN COUNT(DISTINCT u.Id) > 0 
                THEN (COUNT(DISTINCT CASE WHEN l.Status = 'active' THEN u.Id END) * 100.0) / COUNT(DISTINCT u.Id)
                ELSE 0 
            END as OccupancyRate,
            CASE 
                WHEN COUNT(DISTINCT u.Id) > 0 
                THEN (COUNT(DISTINCT CASE WHEN l.Status != 'active' OR l.Id IS NULL THEN u.Id END) * 100.0) / COUNT(DISTINCT u.Id)
                ELSE 0 
            END as VacancyRate,
            
            -- Tenant metrics
            COUNT(DISTINCT t.Id) as TotalTenants,
            COUNT(DISTINCT CASE WHEN l.Status = 'active' THEN t.Id END) as ActiveTenants,
            COUNT(DISTINCT CASE WHEN l.Status != 'active' THEN t.Id END) as InactiveTenants,
            COUNT(DISTINCT CASE WHEN MONTH(l.StartDate) = @Month AND YEAR(l.StartDate) = @Year THEN t.Id END) as NewTenants,
            COUNT(DISTINCT CASE WHEN MONTH(l.EndDate) = @Month AND YEAR(l.EndDate) = @Year THEN t.Id END) as DepartedTenants,
            0.0 as AverageTenancyDuration, -- Will be calculated later
            0.0 as PaymentComplianceRate, -- Will be calculated later
            
            -- Maintenance metrics
            COUNT(DISTINCT mr.Id) as TotalMaintenanceRequests,
            COUNT(DISTINCT CASE WHEN mr.Status = 'completed' THEN mr.Id END) as CompletedRequests,
            COUNT(DISTINCT CASE WHEN mr.Status = 'pending' THEN mr.Id END) as PendingRequests,
            COUNT(DISTINCT CASE WHEN mr.Status = 'in_progress' THEN mr.Id END) as InProgressRequests,
            COUNT(DISTINCT CASE WHEN mr.Priority = 'urgent' THEN mr.Id END) as UrgentRequests,
            0.0 as AverageCompletionTime, -- Will be calculated later
            ISNULL(SUM(mr.EstimatedCost), 0) as TotalEstimatedCost,
            ISNULL(SUM(mr.ActualCost), 0) as TotalActualCost,
            
            -- Calculated metrics
            CASE 
                WHEN COUNT(DISTINCT u.Id) > 0 
                THEN ISNULL(SUM(CASE WHEN MONTH(pa.DueDate) = @Month AND YEAR(pa.DueDate) = @Year THEN pa.Amount ELSE 0 END), 0) / COUNT(DISTINCT u.Id)
                ELSE 0 
            END as RevenuePerUnit,
            CASE 
                WHEN COUNT(DISTINCT u.Id) > 0 
                THEN ISNULL(SUM(CASE WHEN MONTH(pa.DueDate) = @Month AND YEAR(pa.DueDate) = @Year THEN pa.Amount ELSE 0 END), 0) / (COUNT(DISTINCT u.Id) * 800)
                ELSE 0 
            END as RevenuePerSquareFoot,
            CASE 
                WHEN COUNT(DISTINCT u.Id) > 0 
                THEN ISNULL(SUM(CASE WHEN mr.Status = 'completed' AND MONTH(mr.CompletedDate) = @Month AND YEAR(mr.CompletedDate) = @Year THEN mr.EstimatedCost ELSE 0 END), 0) / COUNT(DISTINCT u.Id)
                ELSE 0 
            END as MaintenanceCostPerUnit,
            
            GETUTCDATE() as CreatedAt,
            GETUTCDATE() as UpdatedAt
            
        FROM dbo.Properties p
        LEFT JOIN dbo.Units u ON p.Id = u.PropertyId
        LEFT JOIN dbo.Leases l ON u.Id = l.UnitId AND l.Status = 'active'
        LEFT JOIN dbo.Tenants t ON l.TenantId = t.Id
        LEFT JOIN dbo.Payments pa ON t.Id = pa.TenantId
        LEFT JOIN dbo.MaintenanceRequests mr ON p.Id = mr.PropertyId
        GROUP BY p.Id, p.Name, p.City, p.State;
        
        SET @CurrentDate = DATEADD(MONTH, 1, @CurrentDate);
    END;
    
    PRINT 'Real data aggregated successfully!';
END
ELSE
BEGIN
    PRINT 'No existing properties found. Creating minimal sample data for testing...';
    
    -- Create minimal sample data for testing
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
        GETDATE(), YEAR(GETDATE()), MONTH(GETDATE()), 
        CASE WHEN MONTH(GETDATE()) <= 3 THEN 1 WHEN MONTH(GETDATE()) <= 6 THEN 2 WHEN MONTH(GETDATE()) <= 9 THEN 3 ELSE 4 END,
        1, 'Sample Property', 'Apartment', 'Sample City', 'Sample State',
        600000, 50000, 5000, 6000, 44000,
        5.0, 25, 23, 2, 92.0, 8.0,
        23, 23, 0, 2, 1,
        18.0, 95.0,
        15, 12, 2, 1, 1,
        3.5, 5000, 4800,
        2000, 2.5, 240,
        GETUTCDATE(), GETUTCDATE()
    );
    
    PRINT 'Sample data created for testing.';
END;

-- Show summary
SELECT 
    COUNT(*) as TotalRecords,
    MIN(ReportDate) as EarliestDate,
    MAX(ReportDate) as LatestDate,
    COUNT(DISTINCT PropertyId) as UniqueProperties,
    SUM(MonthlyRevenue) as TotalMonthlyRevenue
FROM ReportsData;

PRINT 'ReportsData population completed!';
