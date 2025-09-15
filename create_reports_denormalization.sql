-- Reports Module Denormalization Strategy
-- This creates optimized tables for fast reporting

-- 1. Create a denormalized daily metrics table
CREATE TABLE DailyMetrics (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Date DATE NOT NULL,
    PropertyId INT,
    UnitId INT,
    TenantId INT,
    
    -- Financial Metrics
    DailyRevenue DECIMAL(18,2) DEFAULT 0,
    OutstandingAmount DECIMAL(18,2) DEFAULT 0,
    MaintenanceCost DECIMAL(18,2) DEFAULT 0,
    
    -- Occupancy Metrics
    IsOccupied BIT DEFAULT 0,
    OccupancyRate DECIMAL(5,2) DEFAULT 0,
    
    -- Maintenance Metrics
    MaintenanceRequests INT DEFAULT 0,
    CompletedRequests INT DEFAULT 0,
    PendingRequests INT DEFAULT 0,
    
    -- Tenant Metrics
    ActiveTenants INT DEFAULT 0,
    NewTenants INT DEFAULT 0,
    DepartedTenants INT DEFAULT 0,
    
    -- Indexes for fast queries
    INDEX IX_DailyMetrics_Date (Date),
    INDEX IX_DailyMetrics_PropertyId (PropertyId),
    INDEX IX_DailyMetrics_Date_PropertyId (Date, PropertyId)
);

-- 2. Create monthly aggregated metrics table
CREATE TABLE MonthlyMetrics (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Year INT NOT NULL,
    Month INT NOT NULL,
    PropertyId INT,
    
    -- Financial Aggregates
    TotalRevenue DECIMAL(18,2) DEFAULT 0,
    AverageRevenue DECIMAL(18,2) DEFAULT 0,
    OutstandingPayments DECIMAL(18,2) DEFAULT 0,
    MaintenanceCosts DECIMAL(18,2) DEFAULT 0,
    NetIncome DECIMAL(18,2) DEFAULT 0,
    
    -- Occupancy Aggregates
    AverageOccupancyRate DECIMAL(5,2) DEFAULT 0,
    PeakOccupancyRate DECIMAL(5,2) DEFAULT 0,
    VacancyRate DECIMAL(5,2) DEFAULT 0,
    
    -- Maintenance Aggregates
    TotalMaintenanceRequests INT DEFAULT 0,
    CompletedMaintenanceRequests INT DEFAULT 0,
    AverageCompletionTime DECIMAL(5,2) DEFAULT 0,
    UrgentRequests INT DEFAULT 0,
    
    -- Tenant Aggregates
    TotalTenants INT DEFAULT 0,
    ActiveTenants INT DEFAULT 0,
    NewTenants INT DEFAULT 0,
    DepartedTenants INT DEFAULT 0,
    AverageTenancyDuration DECIMAL(5,2) DEFAULT 0,
    
    -- Timestamps
    CreatedAt DATETIME2 DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2 DEFAULT GETUTCDATE(),
    
    -- Constraints
    CONSTRAINT UQ_MonthlyMetrics_Year_Month_Property UNIQUE (Year, Month, PropertyId),
    INDEX IX_MonthlyMetrics_Year_Month (Year, Month),
    INDEX IX_MonthlyMetrics_PropertyId (PropertyId)
);

-- 3. Create property performance summary table
CREATE TABLE PropertyPerformanceSummary (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    PropertyId INT NOT NULL,
    PropertyName NVARCHAR(255) NOT NULL,
    PropertyType NVARCHAR(50),
    City NVARCHAR(100),
    State NVARCHAR(50),
    
    -- Current Metrics
    TotalUnits INT DEFAULT 0,
    OccupiedUnits INT DEFAULT 0,
    VacantUnits INT DEFAULT 0,
    OccupancyRate DECIMAL(5,2) DEFAULT 0,
    
    -- Financial Metrics
    PropertyValue DECIMAL(18,2) DEFAULT 0,
    MonthlyRent DECIMAL(18,2) DEFAULT 0,
    AnnualRevenue DECIMAL(18,2) DEFAULT 0,
    MaintenanceCosts DECIMAL(18,2) DEFAULT 0,
    NetOperatingIncome DECIMAL(18,2) DEFAULT 0,
    
    -- Performance Metrics
    RevenuePerSquareFoot DECIMAL(10,2) DEFAULT 0,
    RevenuePerUnit DECIMAL(10,2) DEFAULT 0,
    MaintenanceCostPerUnit DECIMAL(10,2) DEFAULT 0,
    
    -- Timestamps
    LastUpdated DATETIME2 DEFAULT GETUTCDATE(),
    
    -- Constraints
    CONSTRAINT UQ_PropertyPerformanceSummary_PropertyId UNIQUE (PropertyId),
    INDEX IX_PropertyPerformanceSummary_City (City),
    INDEX IX_PropertyPerformanceSummary_PropertyType (PropertyType)
);

-- 4. Create tenant analytics summary table
CREATE TABLE TenantAnalyticsSummary (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TenantId INT NOT NULL,
    TenantName NVARCHAR(255) NOT NULL,
    PropertyId INT,
    PropertyName NVARCHAR(255),
    UnitId INT,
    UnitNumber NVARCHAR(50),
    
    -- Tenant Status
    Status NVARCHAR(50) DEFAULT 'active',
    LeaseStartDate DATE,
    LeaseEndDate DATE,
    TenancyDuration INT DEFAULT 0, -- in days
    
    -- Payment Metrics
    TotalPayments DECIMAL(18,2) DEFAULT 0,
    OnTimePayments INT DEFAULT 0,
    LatePayments INT DEFAULT 0,
    PaymentComplianceRate DECIMAL(5,2) DEFAULT 0,
    OutstandingBalance DECIMAL(18,2) DEFAULT 0,
    
    -- Maintenance Metrics
    MaintenanceRequests INT DEFAULT 0,
    CompletedRequests INT DEFAULT 0,
    AverageRequestTime DECIMAL(5,2) DEFAULT 0,
    
    -- Timestamps
    LastUpdated DATETIME2 DEFAULT GETUTCDATE(),
    
    -- Constraints
    CONSTRAINT UQ_TenantAnalyticsSummary_TenantId UNIQUE (TenantId),
    INDEX IX_TenantAnalyticsSummary_PropertyId (PropertyId),
    INDEX IX_TenantAnalyticsSummary_Status (Status)
);

-- 5. Create maintenance analytics summary table
CREATE TABLE MaintenanceAnalyticsSummary (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    PropertyId INT,
    PropertyName NVARCHAR(255),
    UnitId INT,
    UnitNumber NVARCHAR(50),
    
    -- Request Metrics
    TotalRequests INT DEFAULT 0,
    CompletedRequests INT DEFAULT 0,
    PendingRequests INT DEFAULT 0,
    InProgressRequests INT DEFAULT 0,
    UrgentRequests INT DEFAULT 0,
    
    -- Cost Metrics
    TotalEstimatedCost DECIMAL(18,2) DEFAULT 0,
    TotalActualCost DECIMAL(18,2) DEFAULT 0,
    CostVariance DECIMAL(18,2) DEFAULT 0,
    AverageCostPerRequest DECIMAL(10,2) DEFAULT 0,
    
    -- Time Metrics
    AverageCompletionTime DECIMAL(5,2) DEFAULT 0,
    FastestCompletion DECIMAL(5,2) DEFAULT 0,
    SlowestCompletion DECIMAL(5,2) DEFAULT 0,
    
    -- Priority Breakdown
    HighPriorityRequests INT DEFAULT 0,
    MediumPriorityRequests INT DEFAULT 0,
    LowPriorityRequests INT DEFAULT 0,
    
    -- Timestamps
    LastUpdated DATETIME2 DEFAULT GETUTCDATE(),
    
    -- Constraints
    INDEX IX_MaintenanceAnalyticsSummary_PropertyId (PropertyId),
    INDEX IX_MaintenanceAnalyticsSummary_LastUpdated (LastUpdated)
);

-- 6. Create stored procedures for data aggregation

-- Procedure to update daily metrics
CREATE PROCEDURE sp_UpdateDailyMetrics
    @Date DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    IF @Date IS NULL
        SET @Date = CAST(GETUTCDATE() AS DATE);
    
    -- Delete existing data for the date
    DELETE FROM DailyMetrics WHERE Date = @Date;
    
    -- Insert aggregated daily data
    INSERT INTO DailyMetrics (
        Date, PropertyId, UnitId, TenantId,
        DailyRevenue, OutstandingAmount, MaintenanceCost,
        IsOccupied, OccupancyRate,
        MaintenanceRequests, CompletedRequests, PendingRequests,
        ActiveTenants, NewTenants, DepartedTenants
    )
    SELECT 
        @Date,
        p.Id as PropertyId,
        u.Id as UnitId,
        t.Id as TenantId,
        ISNULL(payments.DailyRevenue, 0) as DailyRevenue,
        ISNULL(payments.OutstandingAmount, 0) as OutstandingAmount,
        ISNULL(maintenance.DailyMaintenanceCost, 0) as MaintenanceCost,
        CASE WHEN u.Status = 'occupied' THEN 1 ELSE 0 END as IsOccupied,
        CASE WHEN p.TotalUnits > 0 THEN (CAST(p.OccupiedUnits AS DECIMAL) / p.TotalUnits) * 100 ELSE 0 END as OccupancyRate,
        ISNULL(maintenance.DailyRequests, 0) as MaintenanceRequests,
        ISNULL(maintenance.CompletedRequests, 0) as CompletedRequests,
        ISNULL(maintenance.PendingRequests, 0) as PendingRequests,
        CASE WHEN t.Status = 'active' THEN 1 ELSE 0 END as ActiveTenants,
        CASE WHEN CAST(t.CreatedAt AS DATE) = @Date THEN 1 ELSE 0 END as NewTenants,
        CASE WHEN t.Status = 'inactive' AND CAST(t.UpdatedAt AS DATE) = @Date THEN 1 ELSE 0 END as DepartedTenants
    FROM Properties p
    LEFT JOIN Units u ON p.Id = u.PropertyId
    LEFT JOIN Tenants t ON u.Id = t.Id -- Assuming tenant-unit relationship
    LEFT JOIN (
        SELECT 
            PropertyId,
            SUM(CASE WHEN CAST(DueDate AS DATE) = @Date AND Status = 'completed' THEN Amount ELSE 0 END) as DailyRevenue,
            SUM(CASE WHEN Status IN ('pending', 'overdue') THEN Amount ELSE 0 END) as OutstandingAmount
        FROM Payments
        GROUP BY PropertyId
    ) payments ON p.Id = payments.PropertyId
    LEFT JOIN (
        SELECT 
            PropertyId,
            COUNT(*) as DailyRequests,
            SUM(CASE WHEN Status = 'completed' THEN 1 ELSE 0 END) as CompletedRequests,
            SUM(CASE WHEN Status = 'pending' THEN 1 ELSE 0 END) as PendingRequests,
            SUM(CASE WHEN CAST(CreatedAt AS DATE) = @Date AND ActualCost IS NOT NULL THEN ActualCost ELSE 0 END) as DailyMaintenanceCost
        FROM MaintenanceRequests
        WHERE CAST(CreatedAt AS DATE) = @Date
        GROUP BY PropertyId
    ) maintenance ON p.Id = maintenance.PropertyId;
END;

-- Procedure to update monthly metrics
CREATE PROCEDURE sp_UpdateMonthlyMetrics
    @Year INT = NULL,
    @Month INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    IF @Year IS NULL SET @Year = YEAR(GETUTCDATE());
    IF @Month IS NULL SET @Month = MONTH(GETUTCDATE());
    
    -- Delete existing data for the month
    DELETE FROM MonthlyMetrics WHERE Year = @Year AND Month = @Month;
    
    -- Insert aggregated monthly data
    INSERT INTO MonthlyMetrics (
        Year, Month, PropertyId,
        TotalRevenue, AverageRevenue, OutstandingPayments, MaintenanceCosts, NetIncome,
        AverageOccupancyRate, PeakOccupancyRate, VacancyRate,
        TotalMaintenanceRequests, CompletedMaintenanceRequests, AverageCompletionTime, UrgentRequests,
        TotalTenants, ActiveTenants, NewTenants, DepartedTenants, AverageTenancyDuration
    )
    SELECT 
        @Year,
        @Month,
        p.Id as PropertyId,
        ISNULL(payments.TotalRevenue, 0) as TotalRevenue,
        ISNULL(payments.AverageRevenue, 0) as AverageRevenue,
        ISNULL(payments.OutstandingPayments, 0) as OutstandingPayments,
        ISNULL(maintenance.TotalCost, 0) as MaintenanceCosts,
        ISNULL(payments.TotalRevenue, 0) - ISNULL(maintenance.TotalCost, 0) as NetIncome,
        ISNULL(occupancy.AverageOccupancyRate, 0) as AverageOccupancyRate,
        ISNULL(occupancy.PeakOccupancyRate, 0) as PeakOccupancyRate,
        100 - ISNULL(occupancy.AverageOccupancyRate, 0) as VacancyRate,
        ISNULL(maintenance.TotalRequests, 0) as TotalMaintenanceRequests,
        ISNULL(maintenance.CompletedRequests, 0) as CompletedMaintenanceRequests,
        ISNULL(maintenance.AverageCompletionTime, 0) as AverageCompletionTime,
        ISNULL(maintenance.UrgentRequests, 0) as UrgentRequests,
        ISNULL(tenants.TotalTenants, 0) as TotalTenants,
        ISNULL(tenants.ActiveTenants, 0) as ActiveTenants,
        ISNULL(tenants.NewTenants, 0) as NewTenants,
        ISNULL(tenants.DepartedTenants, 0) as DepartedTenants,
        ISNULL(tenants.AverageTenancyDuration, 0) as AverageTenancyDuration
    FROM Properties p
    LEFT JOIN (
        SELECT 
            PropertyId,
            SUM(CASE WHEN YEAR(DueDate) = @Year AND MONTH(DueDate) = @Month AND Status = 'completed' THEN Amount ELSE 0 END) as TotalRevenue,
            AVG(CASE WHEN YEAR(DueDate) = @Year AND MONTH(DueDate) = @Month AND Status = 'completed' THEN Amount ELSE NULL END) as AverageRevenue,
            SUM(CASE WHEN Status IN ('pending', 'overdue') THEN Amount ELSE 0 END) as OutstandingPayments
        FROM Payments
        GROUP BY PropertyId
    ) payments ON p.Id = payments.PropertyId
    LEFT JOIN (
        SELECT 
            PropertyId,
            COUNT(*) as TotalRequests,
            SUM(CASE WHEN Status = 'completed' THEN 1 ELSE 0 END) as CompletedRequests,
            AVG(CASE WHEN Status = 'completed' AND CompletedDate IS NOT NULL 
                THEN DATEDIFF(DAY, CreatedAt, CompletedDate) ELSE NULL END) as AverageCompletionTime,
            SUM(CASE WHEN Priority = 'urgent' THEN 1 ELSE 0 END) as UrgentRequests,
            SUM(CASE WHEN YEAR(CreatedAt) = @Year AND MONTH(CreatedAt) = @Month AND ActualCost IS NOT NULL 
                THEN ActualCost ELSE 0 END) as TotalCost
        FROM MaintenanceRequests
        WHERE YEAR(CreatedAt) = @Year AND MONTH(CreatedAt) = @Month
        GROUP BY PropertyId
    ) maintenance ON p.Id = maintenance.PropertyId
    LEFT JOIN (
        SELECT 
            PropertyId,
            AVG(CASE WHEN TotalUnits > 0 THEN (CAST(OccupiedUnits AS DECIMAL) / TotalUnits) * 100 ELSE 0 END) as AverageOccupancyRate,
            MAX(CASE WHEN TotalUnits > 0 THEN (CAST(OccupiedUnits AS DECIMAL) / TotalUnits) * 100 ELSE 0 END) as PeakOccupancyRate
        FROM Properties
        GROUP BY PropertyId
    ) occupancy ON p.Id = occupancy.PropertyId
    LEFT JOIN (
        SELECT 
            PropertyId,
            COUNT(*) as TotalTenants,
            SUM(CASE WHEN Status = 'active' THEN 1 ELSE 0 END) as ActiveTenants,
            SUM(CASE WHEN YEAR(CreatedAt) = @Year AND MONTH(CreatedAt) = @Month THEN 1 ELSE 0 END) as NewTenants,
            SUM(CASE WHEN Status = 'inactive' AND YEAR(UpdatedAt) = @Year AND MONTH(UpdatedAt) = @Month THEN 1 ELSE 0 END) as DepartedTenants,
            AVG(CASE WHEN Status = 'active' THEN DATEDIFF(DAY, CreatedAt, GETUTCDATE()) ELSE NULL END) as AverageTenancyDuration
        FROM Tenants
        GROUP BY PropertyId
    ) tenants ON p.Id = tenants.PropertyId;
END;

-- 7. Create indexes for optimal performance
CREATE INDEX IX_DailyMetrics_Date_PropertyId_Revenue ON DailyMetrics (Date, PropertyId, DailyRevenue);
CREATE INDEX IX_MonthlyMetrics_Year_Month_Revenue ON MonthlyMetrics (Year, Month, TotalRevenue);
CREATE INDEX IX_PropertyPerformanceSummary_OccupancyRate ON PropertyPerformanceSummary (OccupancyRate);
CREATE INDEX IX_TenantAnalyticsSummary_PaymentCompliance ON TenantAnalyticsSummary (PaymentComplianceRate);

-- 8. Create a view for fast report queries
CREATE VIEW v_ReportsDashboard AS
SELECT 
    mm.Year,
    mm.Month,
    pps.PropertyName,
    pps.PropertyType,
    pps.City,
    pps.State,
    mm.TotalRevenue,
    mm.AverageRevenue,
    mm.OutstandingPayments,
    mm.MaintenanceCosts,
    mm.NetIncome,
    mm.AverageOccupancyRate,
    mm.PeakOccupancyRate,
    mm.VacancyRate,
    mm.TotalMaintenanceRequests,
    mm.CompletedMaintenanceRequests,
    mm.AverageCompletionTime,
    mm.UrgentRequests,
    mm.TotalTenants,
    mm.ActiveTenants,
    mm.NewTenants,
    mm.DepartedTenants,
    mm.AverageTenancyDuration
FROM MonthlyMetrics mm
LEFT JOIN PropertyPerformanceSummary pps ON mm.PropertyId = pps.PropertyId;

PRINT 'Reports denormalization tables and procedures created successfully!';
PRINT 'Next steps:';
PRINT '1. Run sp_UpdateDailyMetrics to populate daily data';
PRINT '2. Run sp_UpdateMonthlyMetrics to populate monthly data';
PRINT '3. Set up scheduled jobs to update these tables regularly';
PRINT '4. Update ReportsController to use these denormalized tables';
