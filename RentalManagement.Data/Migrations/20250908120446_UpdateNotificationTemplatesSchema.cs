using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RentalManagement.Data.Migrations
{
    /// <inheritdoc />
    public partial class UpdateNotificationTemplatesSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_NotificationTemplates_Users_UserId",
                table: "NotificationTemplates");

            migrationBuilder.DropColumn(
                name: "CreatedBy",
                table: "NotificationTemplates");

            migrationBuilder.DropColumn(
                name: "MessageConfig",
                table: "NotificationTemplates");

            migrationBuilder.DropColumn(
                name: "TargetConfig",
                table: "NotificationTemplates");

            migrationBuilder.DropColumn(
                name: "TimingConfig",
                table: "NotificationTemplates");

            migrationBuilder.RenameColumn(
                name: "UserId",
                table: "NotificationTemplates",
                newName: "UpdatedBy");

            migrationBuilder.RenameColumn(
                name: "Enabled",
                table: "NotificationTemplates",
                newName: "IsActive");

            migrationBuilder.RenameIndex(
                name: "IX_NotificationTemplates_UserId",
                table: "NotificationTemplates",
                newName: "IX_NotificationTemplates_UpdatedBy");

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "NotificationTemplates",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(500)",
                oldMaxLength: 500,
                oldNullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Body",
                table: "NotificationTemplates",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Category",
                table: "NotificationTemplates",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "general");

            migrationBuilder.AddColumn<bool>(
                name: "IsSystemTemplate",
                table: "NotificationTemplates",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "Subject",
                table: "NotificationTemplates",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_NotificationTemplates_Name",
                table: "NotificationTemplates",
                column: "Name",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_NotificationTemplates_Users_UpdatedBy",
                table: "NotificationTemplates",
                column: "UpdatedBy",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_NotificationTemplates_Users_UpdatedBy",
                table: "NotificationTemplates");

            migrationBuilder.DropIndex(
                name: "IX_NotificationTemplates_Name",
                table: "NotificationTemplates");

            migrationBuilder.DropColumn(
                name: "Body",
                table: "NotificationTemplates");

            migrationBuilder.DropColumn(
                name: "Category",
                table: "NotificationTemplates");

            migrationBuilder.DropColumn(
                name: "IsSystemTemplate",
                table: "NotificationTemplates");

            migrationBuilder.DropColumn(
                name: "Subject",
                table: "NotificationTemplates");

            migrationBuilder.RenameColumn(
                name: "UpdatedBy",
                table: "NotificationTemplates",
                newName: "UserId");

            migrationBuilder.RenameColumn(
                name: "IsActive",
                table: "NotificationTemplates",
                newName: "Enabled");

            migrationBuilder.RenameIndex(
                name: "IX_NotificationTemplates_UpdatedBy",
                table: "NotificationTemplates",
                newName: "IX_NotificationTemplates_UserId");

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "NotificationTemplates",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(200)",
                oldMaxLength: 200,
                oldNullable: true);

            migrationBuilder.AddColumn<int>(
                name: "CreatedBy",
                table: "NotificationTemplates",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "MessageConfig",
                table: "NotificationTemplates",
                type: "nvarchar(4000)",
                maxLength: 4000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TargetConfig",
                table: "NotificationTemplates",
                type: "nvarchar(4000)",
                maxLength: 4000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TimingConfig",
                table: "NotificationTemplates",
                type: "nvarchar(4000)",
                maxLength: 4000,
                nullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_NotificationTemplates_Users_UserId",
                table: "NotificationTemplates",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id");
        }
    }
}
