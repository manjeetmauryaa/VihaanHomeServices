using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Vihaan.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCustomerPushTokens : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "CustomerPushTokens",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CustomerId = table.Column<int>(type: "int", nullable: false),
                    ExpoPushToken = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    Platform = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CustomerPushTokens", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CustomerPushTokens_Customers_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CustomerPushTokens_CustomerId",
                table: "CustomerPushTokens",
                column: "CustomerId");

            migrationBuilder.CreateIndex(
                name: "IX_CustomerPushTokens_ExpoPushToken",
                table: "CustomerPushTokens",
                column: "ExpoPushToken",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CustomerPushTokens");
        }
    }
}
