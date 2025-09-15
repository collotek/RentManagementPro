using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RentalManagement.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddReportsDataTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ReportsData",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ReportDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ReportYear = table.Column<int>(type: "int", nullable: false),
                    ReportMonth = table.Column<int>(type: "int", nullable: false),
                    ReportQuarter = table.Column<int>(type: "int", nullable: false),
                    PropertyId = table.Column<int>(type: "int", nullable: true),
                    PropertyName = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    PropertyType = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    PropertyCity = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    PropertyState = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    TotalRevenue = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    MonthlyRevenue = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    OutstandingPayments = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    MaintenanceCosts = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    NetIncome = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    RevenueGrowth = table.Column<decimal>(type: "decimal(5,2)", nullable: false),
                    TotalUnits = table.Column<int>(type: "int", nullable: false),
                    OccupiedUnits = table.Column<int>(type: "int", nullable: false),
                    VacantUnits = table.Column<int>(type: "int", nullable: false),
                    OccupancyRate = table.Column<decimal>(type: "decimal(5,2)", nullable: false),
                    VacancyRate = table.Column<decimal>(type: "decimal(5,2)", nullable: false),
                    TotalTenants = table.Column<int>(type: "int", nullable: false),
                    ActiveTenants = table.Column<int>(type: "int", nullable: false),
                    InactiveTenants = table.Column<int>(type: "int", nullable: false),
                    NewTenants = table.Column<int>(type: "int", nullable: false),
                    DepartedTenants = table.Column<int>(type: "int", nullable: false),
                    AverageTenancyDuration = table.Column<decimal>(type: "decimal(5,2)", nullable: false),
                    PaymentComplianceRate = table.Column<decimal>(type: "decimal(5,2)", nullable: false),
                    TotalMaintenanceRequests = table.Column<int>(type: "int", nullable: false),
                    CompletedRequests = table.Column<int>(type: "int", nullable: false),
                    PendingRequests = table.Column<int>(type: "int", nullable: false),
                    InProgressRequests = table.Column<int>(type: "int", nullable: false),
                    UrgentRequests = table.Column<int>(type: "int", nullable: false),
                    AverageCompletionTime = table.Column<decimal>(type: "decimal(5,2)", nullable: false),
                    TotalEstimatedCost = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    TotalActualCost = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    RevenuePerUnit = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    RevenuePerSquareFoot = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    MaintenanceCostPerUnit = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ReportsData", x => x.Id);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ReportsData");
        }
    }
}
