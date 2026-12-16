using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Vihaan.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddBookingAddressLocation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "CustomerAddressId",
                table: "ServiceBookings",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "Latitude",
                table: "ServiceBookings",
                type: "float",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "Longitude",
                table: "ServiceBookings",
                type: "float",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_ServiceBookings_CustomerAddressId",
                table: "ServiceBookings",
                column: "CustomerAddressId");

            migrationBuilder.AddForeignKey(
                name: "FK_ServiceBookings_CustomerAddresses_CustomerAddressId",
                table: "ServiceBookings",
                column: "CustomerAddressId",
                principalTable: "CustomerAddresses",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ServiceBookings_CustomerAddresses_CustomerAddressId",
                table: "ServiceBookings");

            migrationBuilder.DropIndex(
                name: "IX_ServiceBookings_CustomerAddressId",
                table: "ServiceBookings");

            migrationBuilder.DropColumn(
                name: "CustomerAddressId",
                table: "ServiceBookings");

            migrationBuilder.DropColumn(
                name: "Latitude",
                table: "ServiceBookings");

            migrationBuilder.DropColumn(
                name: "Longitude",
                table: "ServiceBookings");
        }
    }
}
