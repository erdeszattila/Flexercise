using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MesApi.Migrations
{
    /// <inheritdoc />
    public partial class NewColumnModifiedTimeAndLastUpdateToProductsTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                table: "Products",
                name: "ModifiedTime",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                table: "Products",
                name: "LastUpdate",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                table: "Products",
                name: "ModifiedTime");

            migrationBuilder.DropColumn(
                table: "Products",
                name: "LastUpdate");
        }
    }
}
