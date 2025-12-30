using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Article.API.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Articles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Reference = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    Category = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    Price = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    WarrantyMonths = table.Column<int>(type: "int", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Articles", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ClientArticles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ClientId = table.Column<int>(type: "int", nullable: false),
                    ArticleId = table.Column<int>(type: "int", nullable: false),
                    SerialNumber = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    PurchaseDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    WarrantyEndDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IsUnderWarranty = table.Column<bool>(type: "bit", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ClientArticles", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ClientArticles_Articles_ArticleId",
                        column: x => x.ArticleId,
                        principalTable: "Articles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Articles",
                columns: new[] { "Id", "Category", "CreatedAt", "Description", "IsActive", "Name", "Price", "Reference", "UpdatedAt", "WarrantyMonths" },
                values: new object[,]
                {
                    { 1, "Radiateur", new DateTime(2025, 12, 25, 10, 56, 37, 746, DateTimeKind.Utc).AddTicks(4735), "Radiateur acier blanc", true, "Radiateur Acier 1000W", 150.00m, "RAD-1000", null, 24 },
                    { 2, "Chaudiere", new DateTime(2025, 12, 25, 10, 56, 37, 746, DateTimeKind.Utc).AddTicks(4737), "Chaudière gaz condensation", true, "Chaudière Gaz Murale", 1200.00m, "CHAU-GAZ-01", null, 36 },
                    { 3, "Robinetterie", new DateTime(2025, 12, 25, 10, 56, 37, 746, DateTimeKind.Utc).AddTicks(4739), "Mitigeur chromé", true, "Robinet Mitigeur Cuisine", 80.00m, "ROB-MIT-01", null, 12 }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Articles_Category",
                table: "Articles",
                column: "Category");

            migrationBuilder.CreateIndex(
                name: "IX_Articles_IsActive",
                table: "Articles",
                column: "IsActive");

            migrationBuilder.CreateIndex(
                name: "IX_Articles_Reference",
                table: "Articles",
                column: "Reference",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ClientArticles_ArticleId",
                table: "ClientArticles",
                column: "ArticleId");

            migrationBuilder.CreateIndex(
                name: "IX_ClientArticles_ClientId",
                table: "ClientArticles",
                column: "ClientId");

            migrationBuilder.CreateIndex(
                name: "IX_ClientArticles_IsUnderWarranty",
                table: "ClientArticles",
                column: "IsUnderWarranty");

            migrationBuilder.CreateIndex(
                name: "IX_ClientArticles_SerialNumber",
                table: "ClientArticles",
                column: "SerialNumber",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ClientArticles");

            migrationBuilder.DropTable(
                name: "Articles");
        }
    }
}
