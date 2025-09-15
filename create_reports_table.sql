-- Create Denormalized Reports Table
-- This is the industry standard approach for high-performance reporting

CREATE TABLE ReportsData (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    
    -- Time Dimensions
    ReportDate DATE NOT NULL,
    ReportYear INT NOT NULL,
    ReportMonth INT NOT NULL,
    ReportQuarter INT NOT NULL,
    
    -- Property Dimensions
    PropertyId INT,
    PropertyName NVARCHAR(255),
    PropertyType NVARCHAR(50),
    PropertyCity NVARCHAR(100),
    PropertyState NVARCHAR(50),
    
    -- Financial Metrics
    TotalRevenue DECIMAL(18,2) DEFAULT 0,
    MonthlyRevenue DECIMAL(18,2) DEFAULT 0,
    OutstandingPayments DECIMAL(18,2) DEFAULT 0,
    MaintenanceCosts DECIMAL(18,2) DEFAULT 0,
    NetIncome DECIMAL(18,2) DEFAULT 0,
    RevenueGrowth DECIMAL(5,2) DEFAULT 0,
    
    -- Occupancy Metrics
    TotalUnits INT DEFAULT 0,
    OccupiedUnits INT DEFAULT 0,
    VacantUnits INT DEFAULT 0,
    OccupancyRate DECIMAL(5,2) DEFAULT 0,
    VacancyRate DECIMAL(5,2) DEFAULT 0,
    
    -- Tenant Metrics
    TotalTenants INT DEFAULT 0,
    ActiveTenants INT DEFAULT 0,
    InactiveTenants INT DEFAULT 0,
    NewTenants INT DEFAULT 0,
    DepartedTenants INT DEFAULT 0,
    AverageTenancyDuration DECIMAL(5,2) DEFAULT 0,
    PaymentComplianceRate DECIMAL(5,2) DEFAULT 0,
    
    -- Maintenance Metrics
    TotalMaintenanceRequests INT DEFAULT 0,
    CompletedRequests INT DEFAULT 0,
    PendingRequests INT DEFAULT 0,
    InProgressRequests INT DEFAULT 0,
    UrgentRequests INT DEFAULT 0,
    AverageCompletionTime DECIMAL(5,2) DEFAULT 0,
    TotalEstimatedCost DECIMAL(18,2) DEFAULT 0,
    TotalActualCost DECIMAL(18,2) DEFAULT 0,
    
    -- Performance Metrics
    RevenuePerUnit DECIMAL(10,2) DEFAULT 0,
    RevenuePerSquareFoot DECIMAL(10,2) DEFAULT 0,
    MaintenanceCostPerUnit DECIMAL(10,2) DEFAULT 0,
    
    -- Timestamps
    CreatedAt DATETIME2 DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2 DEFAULT GETUTCDATE(),
    
    -- Constraints and Indexes
    CONSTRAINT UQ_ReportsData_Date_Property UNIQUE (ReportDate, PropertyId),
    INDEX IX_ReportsData_Date (ReportDate),
    INDEX IX_ReportsData_Year_Month (ReportYear, ReportMonth),
    INDEX IX_ReportsData_PropertyId (PropertyId),
    INDEX IX_ReportsData_Revenue (TotalRevenue),
    INDEX IX_ReportsData_OccupancyRate (OccupancyRate)
);

-- Create a view for easy querying
CREATE VIEW v_ReportsSummary AS
SELECT 
    ReportDate,
    ReportYear,
    ReportMonth,
    ReportQuarter,
    PropertyId,
    PropertyName,
    PropertyType,
    PropertyCity,
    PropertyState,
    TotalRevenue,
    MonthlyRevenue,
    OutstandingPayments,
    MaintenanceCosts,
    NetIncome,
    RevenueGrowth,
    TotalUnits,
    OccupiedUnits,
    VacantUnits,
    OccupancyRate,
    VacancyRate,
    TotalTenants,
    ActiveTenants,
    InactiveTenants,
    NewTenants,
    DepartedTenants,
    AverageTenancyDuration,
    PaymentComplianceRate,
    TotalMaintenanceRequests,
    CompletedRequests,
    PendingRequests,
    InProgressRequests,
    UrgentRequests,
    AverageCompletionTime,
    TotalEstimatedCost,
    TotalActualCost,
    RevenuePerUnit,
    RevenuePerSquareFoot,
    MaintenanceCostPerUnit
FROM ReportsData;

-- Create stored procedure to populate/update reports data
CREATE PROCEDURE sp_UpdateReportsData
    @ReportDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    IF @ReportDate IS NULL
        SET @ReportDate = CAST(GETUTCDATE() AS DATE);
    
    DECLARE @ReportYear INT = YEAR(@ReportDate);
    DECLARE @ReportMonth INT = MONTH(@ReportDate);
    DECLARE @ReportQuarter INT = DATEPART(QUARTER, @ReportDate);
    
    -- Delete existing data for the date
    DELETE FROM ReportsData WHERE ReportDate = @ReportDate;
    
    -- Insert aggregated data for each property
    INSERT INTO ReportsData (
        ReportDate, ReportYear, ReportMonth, ReportQuarter,
        PropertyId, PropertyName, PropertyType, PropertyCity, PropertyState,
        TotalRevenue, MonthlyRevenue, OutstandingPayments, MaintenanceCosts, NetIncome, RevenueGrowth,
        TotalUnits, OccupiedUnits, VacantUnits, OccupancyRate, VacancyRate,
        TotalTenants, ActiveTenants, InactiveTenants, NewTenants, DepartedTenants, AverageTenancyDuration, PaymentComplianceRate,
        TotalMaintenanceRequests, CompletedRequests, PendingRequests, InProgressRequests, UrgentRequests, AverageCompletionTime, TotalEstimatedCost, TotalActualCost,
        RevenuePerUnit, RevenuePerSquareFoot, MaintenanceCostPerUnit
    )
    SELECT 
        @ReportDate,
        @ReportYear,
        @ReportMonth,
        @ReportQuarter,
        p.Id as PropertyId,
        p.Name as PropertyName,
        p.PropertyType,
        p.City as PropertyCity,
        p.State as PropertyState,
        
        -- Financial Metrics
        ISNULL(financial.TotalRevenue, 0) as TotalRevenue,
        ISNULL(financial.MonthlyRevenue, 0) as MonthlyRevenue,
        ISNULL(financial.OutstandingPayments, 0) as OutstandingPayments,
        ISNULL(maintenance.TotalActualCost, 0) as MaintenanceCosts,
        ISNULL(financial.MonthlyRevenue, 0) - ISNULL(maintenance.TotalActualCost, 0) as NetIncome,
        ISNULL(financial.RevenueGrowth, 0) as RevenueGrowth,
        
        -- Occupancy Metrics
        p.TotalUnits,
        p.OccupiedUnits,
        p.TotalUnits - p.OccupiedUnits as VacantUnits,
        CASE WHEN p.TotalUnits > 0 THEN (CAST(p.OccupiedUnits AS DECIMAL) / p.TotalUnits) * 100 ELSE 0 END as OccupancyRate,
        CASE WHEN p.TotalUnits > 0 THEN ((p.TotalUnits - p.OccupiedUnits) * 100.0 / p.TotalUnits) ELSE 0 END as VacancyRate,
        
        -- Tenant Metrics
        ISNULL(tenants.TotalTenants, 0) as TotalTenants,
        ISNULL(tenants.ActiveTenants, 0) as ActiveTenants,
        ISNULL(tenants.InactiveTenants, 0) as InactiveTenants,
        ISNULL(tenants.NewTenants, 0) as NewTenants,
        ISNULL(tenants.DepartedTenants, 0) as DepartedTenants,
        ISNULL(tenants.AverageTenancyDuration, 0) as AverageTenancyDuration,
        ISNULL(tenants.PaymentComplianceRate, 0) as PaymentComplianceRate,
        
        -- Maintenance Metrics
        ISNULL(maintenance.TotalRequests, 0) as TotalMaintenanceRequests,
        ISNULL(maintenance.CompletedRequests, 0) as CompletedRequests,
        ISNULL(maintenance.PendingRequests, 0) as PendingRequests,
        ISNULL(maintenance.InProgressRequests, 0) as InProgressRequests,
        ISNULL(maintenance.UrgentRequests, 0) as UrgentRequests,
        ISNULL(maintenance.AverageCompletionTime, 0) as AverageCompletionTime,
        ISNULL(maintenance.TotalEstimatedCost, 0) as TotalEstimatedCost,
        ISNULL(maintenance.TotalActualCost, 0) as TotalActualCost,
        
        -- Performance Metrics
        CASE WHEN p.TotalUnits > 0 THEN ISNULL(financial.MonthlyRevenue, 0) / p.TotalUnits ELSE 0 END as RevenuePerUnit,
        CASE WHEN p.TotalUnits > 0 THEN ISNULL(financial.MonthlyRevenue, 0) / (p.TotalUnits * 1000) ELSE 0 END as RevenuePerSquareFoot, -- Assuming 1000 sq ft per unit
        CASE WHEN p.TotalUnits > 0 THEN ISNULL(maintenance.TotalActualCost, 0) / p.TotalUnits ELSE 0 END as MaintenanceCostPerUnit
        
    FROM Properties p
    
    -- Financial data subquery
    LEFT JOIN (
        SELECT 
            p.Id as PropertyId,
            SUM(CASE WHEN YEAR(pay.DueDate) = @ReportYear AND MONTH(pay.DueDate) = @ReportMonth AND pay.Status = 'completed' THEN pay.Amount ELSE 0 END) as MonthlyRevenue,
            SUM(CASE WHEN pay.Status = 'completed' THEN pay.Amount ELSE 0 END) as TotalRevenue,
            SUM(CASE WHEN pay.Status IN ('pending', 'overdue') THEN pay.Amount ELSE 0 END) as OutstandingPayments,
            -- Calculate revenue growth (simplified - compare with previous month)
            CASE 
                WHEN LAG(SUM(CASE WHEN YEAR(pay.DueDate) = @ReportYear AND MONTH(pay.DueDate) = @ReportMonth AND pay.Status = 'completed' THEN pay.Amount ELSE 0 END)) OVER (ORDER BY p.Id) > 0
                THEN ((SUM(CASE WHEN YEAR(pay.DueDate) = @ReportYear AND MONTH(pay.DueDate) = @ReportMonth AND pay.Status = 'completed' THEN pay.Amount ELSE 0 END) - 
                       LAG(SUM(CASE WHEN YEAR(pay.DueDate) = @ReportYear AND MONTH(pay.DueDate) = @ReportMonth AND pay.Status = 'completed' THEN pay.Amount ELSE 0 END)) OVER (ORDER BY p.Id)) * 100.0 / 
                      LAG(SUM(CASE WHEN YEAR(pay.DueDate) = @ReportYear AND MONTH(pay.DueDate) = @ReportMonth AND pay.Status = 'completed' THEN pay.Amount ELSE 0 END)) OVER (ORDER BY p.Id))
                ELSE 0 
            END as RevenueGrowth
        FROM Properties p
        LEFT JOIN Payments pay ON p.Id = pay.PropertyId
        GROUP BY p.Id
    ) financial ON p.Id = financial.PropertyId
    
    -- Tenant data subquery
    LEFT JOIN (
        SELECT 
            p.Id as PropertyId,
            COUNT(t.Id) as TotalTenants,
            SUM(CASE WHEN t.Status = 'active' THEN 1 ELSE 0 END) as ActiveTenants,
            SUM(CASE WHEN t.Status = 'inactive' THEN 1 ELSE 0 END) as InactiveTenants,
            SUM(CASE WHEN YEAR(t.CreatedAt) = @ReportYear AND MONTH(t.CreatedAt) = @ReportMonth THEN 1 ELSE 0 END) as NewTenants,
            SUM(CASE WHEN t.Status = 'inactive' AND YEAR(t.UpdatedAt) = @ReportYear AND MONTH(t.UpdatedAt) = @ReportMonth THEN 1 ELSE 0 END) as DepartedTenants,
            AVG(CASE WHEN t.Status = 'active' THEN DATEDIFF(DAY, t.CreatedAt, GETUTCDATE()) ELSE NULL END) as AverageTenancyDuration,
            -- Payment compliance calculation
            CASE 
                WHEN COUNT(t.Id) > 0 
                THEN (SUM(CASE WHEN t.Status = 'active' AND NOT EXISTS (
                    SELECT 1 FROM Payments pay2 
                    WHERE pay2.TenantId = t.Id AND pay2.Status IN ('overdue', 'pending') AND pay2.DueDate < GETUTCDATE()
                ) THEN 1 ELSE 0 END) * 100.0 / COUNT(t.Id))
                ELSE 0 
            END as PaymentComplianceRate
        FROM Properties p
        LEFT JOIN Tenants t ON p.Id = t.Id -- Assuming tenant-property relationship
        GROUP BY p.Id
    ) tenants ON p.Id = tenants.PropertyId
    
    -- Maintenance data subquery
    LEFT JOIN (
        SELECT 
            p.Id as PropertyId,
            COUNT(mr.Id) as TotalRequests,
            SUM(CASE WHEN mr.Status = 'completed' THEN 1 ELSE 0 END) as CompletedRequests,
            SUM(CASE WHEN mr.Status = 'pending' THEN 1 ELSE 0 END) as PendingRequests,
            SUM(CASE WHEN mr.Status = 'in_progress' THEN 1 ELSE 0 END) as InProgressRequests,
            SUM(CASE WHEN mr.Priority = 'urgent' THEN 1 ELSE 0 END) as UrgentRequests,
            AVG(CASE WHEN mr.Status = 'completed' AND mr.CompletedDate IS NOT NULL 
                THEN DATEDIFF(DAY, mr.CreatedAt, mr.CompletedDate) ELSE NULL END) as AverageCompletionTime,
            SUM(ISNULL(mr.EstimatedCost, 0)) as TotalEstimatedCost,
            SUM(ISNULL(mr.ActualCost, 0)) as TotalActualCost
        FROM Properties p
        LEFT JOIN MaintenanceRequests mr ON p.Id = mr.PropertyId
        WHERE YEAR(mr.CreatedAt) = @ReportYear AND MONTH(mr.CreatedAt) = @ReportMonth
        GROUP BY p.Id
    ) maintenance ON p.Id = maintenance.PropertyId;
    
    PRINT 'Reports data updated for date: ' + CAST(@ReportDate AS VARCHAR(10));
END;

-- Create procedure to get financial summary from denormalized data
CREATE PROCEDURE sp_GetFinancialSummary
    @ReportDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    IF @ReportDate IS NULL
        SET @ReportDate = CAST(GETUTCDATE() AS DATE);
    
    SELECT 
        SUM(MonthlyRevenue) as CurrentMonthRevenue,
        SUM(TotalRevenue) as YearToDateRevenue,
        SUM(OutstandingPayments) as OutstandingPayments,
        SUM(MaintenanceCosts) as MaintenanceCosts,
        SUM(NetIncome) as NetIncome,
        AVG(RevenueGrowth) as RevenueGrowth
    FROM ReportsData 
    WHERE ReportDate = @ReportDate;
END;

-- Create procedure to get monthly revenue data
CREATE PROCEDURE sp_GetMonthlyRevenue
    @Year INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    IF @Year IS NULL
        SET @Year = YEAR(GETUTCDATE());
    
    SELECT 
        ReportMonth,
        DATENAME(MONTH, DATEFROMPARTS(@Year, ReportMonth, 1)) as MonthName,
        SUM(MonthlyRevenue) as Revenue,
        COUNT(DISTINCT PropertyId) as PropertyCount
    FROM ReportsData 
    WHERE ReportYear = @Year
    GROUP BY ReportMonth
    ORDER BY ReportMonth;
END;

-- Create procedure to get property performance data
CREATE PROCEDURE sp_GetPropertyPerformance
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        PropertyId,
        PropertyName,
        TotalUnits,
        OccupiedUnits,
        OccupancyRate,
        PropertyValue,
        TotalMaintenanceRequests,
        TotalActualCost as TotalMaintenanceCost
    FROM ReportsData rd
    INNER JOIN Properties p ON rd.PropertyId = p.Id
    WHERE ReportDate = (SELECT MAX(ReportDate) FROM ReportsData)
    ORDER BY OccupancyRate DESC;
END;

PRINT 'Denormalized reports table and procedures created successfully!';
PRINT 'Next steps:';
PRINT '1. Run: EXEC sp_UpdateReportsData';
PRINT '2. Update ReportsController to use these procedures';
PRINT '3. Set up scheduled job to run sp_UpdateReportsData daily';
