using Article.API.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Reflection.Emit;

namespace Article.API.Data
{
    public class ArticleDbContext : DbContext
    {
        public ArticleDbContext(DbContextOptions<ArticleDbContext> options) : base(options)
        {
        }

        public DbSet<Models.Article> Articles { get; set; }
        public DbSet<ClientArticle> ClientArticles { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Models.Article>(entity =>
            {
                entity.HasKey(e => e.Id);

                entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Reference).IsRequired().HasMaxLength(100);
                entity.HasIndex(e => e.Reference).IsUnique();

                entity.Property(e => e.Description).HasMaxLength(1000);
                entity.Property(e => e.Category).IsRequired().HasConversion<string>();
                entity.Property(e => e.Price).IsRequired().HasColumnType("decimal(18,2)");
                entity.Property(e => e.WarrantyMonths).IsRequired();

                entity.HasMany(a => a.ClientArticles)
                    .WithOne(ca => ca.Article)
                    .HasForeignKey(ca => ca.ArticleId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(e => e.Category);
                entity.HasIndex(e => e.IsActive);
            });

            modelBuilder.Entity<ClientArticle>(entity =>
            {
                entity.HasKey(e => e.Id);

                entity.Property(e => e.ClientId).IsRequired();
                entity.Property(e => e.ArticleId).IsRequired();
                entity.Property(e => e.SerialNumber).IsRequired().HasMaxLength(100);
                entity.HasIndex(e => e.SerialNumber).IsUnique();

                entity.Property(e => e.PurchaseDate).IsRequired();
                entity.Property(e => e.WarrantyEndDate).IsRequired();
                entity.Property(e => e.Notes).HasMaxLength(500);

                entity.HasIndex(e => e.ClientId);
                entity.HasIndex(e => e.IsUnderWarranty);
            });
        }
    }
}