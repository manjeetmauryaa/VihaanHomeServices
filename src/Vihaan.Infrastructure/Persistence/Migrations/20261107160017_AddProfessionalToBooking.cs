using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Vihaan.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddProfessionalToBooking : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "AssignedAt",
                table: "ServiceBookings",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ProfessionalId",
                table: "ServiceBookings",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_ServiceBookings_ProfessionalId",
                table: "ServiceBookings",
                column: "ProfessionalId");

            migrationBuilder.AddForeignKey(
                name: "FK_ServiceBookings_Professionals_ProfessionalId",
                table: "ServiceBookings",
                column: "ProfessionalId",
                principalTable: "Professionals",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ServiceBookings_Professionals_ProfessionalId",
                table: "ServiceBookings");

            migrationBuilder.DropIndex(
                name: "IX_ServiceBookings_ProfessionalId",
                table: "ServiceBookings");

            migrationBuilder.DropColumn(
                name: "AssignedAt",
                table: "ServiceBookings");

            migrationBuilder.DropColumn(
                name: "ProfessionalId",
                table: "ServiceBookings");
        }
    }
}
