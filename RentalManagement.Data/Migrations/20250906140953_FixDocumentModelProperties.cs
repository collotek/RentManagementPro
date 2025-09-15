using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RentalManagement.Data.Migrations
{
    /// <inheritdoc />
    public partial class FixDocumentModelProperties : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "MaintenanceRequestId",
                table: "Documents",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedDate",
                table: "DocumentCategories",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<DateTime>(
                name: "LastUpdated",
                table: "DocumentCategories",
                type: "datetime2",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Documents_MaintenanceRequestId",
                table: "Documents",
                column: "MaintenanceRequestId");

            migrationBuilder.AddForeignKey(
                name: "FK_Documents_MaintenanceRequests_MaintenanceRequestId",
                table: "Documents",
                column: "MaintenanceRequestId",
                principalTable: "MaintenanceRequests",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Documents_MaintenanceRequests_MaintenanceRequestId",
                table: "Documents");

            migrationBuilder.DropIndex(
                name: "IX_Documents_MaintenanceRequestId",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "MaintenanceRequestId",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "CreatedDate",
                table: "DocumentCategories");

            migrationBuilder.DropColumn(
                name: "LastUpdated",
                table: "DocumentCategories");
        }
    }
}
