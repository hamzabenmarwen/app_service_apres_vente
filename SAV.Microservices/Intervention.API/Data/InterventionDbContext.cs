using Intervention.API.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Reflection.Emit;

namespace Intervention.API.Data
{
    public class InterventionDbContext : DbContext
    {
        public InterventionDbContext(DbContextOptions<InterventionDbContext> options) : base(options)
        {
        }

        public DbSet<Models.Intervention> Interventions { get; set; }
        public DbSet<InterventionPart> InterventionParts { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Models.Intervention>(entity =>
            {
                entity.HasKey(e => e.Id);

                entity.Property(e => e.ReclamationId).IsRequired();
                entity.Property(e => e.TechnicianId).IsRequired();
                entity.Property(e => e.ClientArticleId).IsRequired();
                entity.Property(e => e.ScheduledDate).IsRequired();
                entity.Property(e => e.Description).IsRequired().HasMaxLength(1000);
                entity.Property(e => e.TechnicianNotes).HasMaxLength(2000);
                entity.Property(e => e.Status).IsRequired().HasConversion<string>();

                entity.Property(e => e.LaborCost).HasColumnType("decimal(18,2)");
                entity.Property(e => e.PartsCost).HasColumnType("decimal(18,2)");
                entity.Property(e => e.TotalCost).HasColumnType("decimal(18,2)");

                entity.HasMany(i => i.Parts)
                    .WithOne(p => p.Intervention)
                    .HasForeignKey(p => p.InterventionId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(e => e.ReclamationId);
                entity.HasIndex(e => e.TechnicianId);
                entity.HasIndex(e => e.Status);
                entity.HasIndex(e => e.ScheduledDate);
            });

            modelBuilder.Entity<InterventionPart>(entity =>
            {
                entity.HasKey(e => e.Id);

                entity.Property(e => e.PartName).IsRequired().HasMaxLength(200);
                entity.Property(e => e.PartReference).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Quantity).IsRequired();
                entity.Property(e => e.UnitPrice).IsRequired().HasColumnType("decimal(18,2)");
                entity.Property(e => e.TotalPrice).IsRequired().HasColumnType("decimal(18,2)");
            });
        }
    }
}