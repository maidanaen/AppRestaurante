using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using OrderBy.Domain.Entities;

namespace OrderBy.Infrastructure.Persistence.Configurations;

public class PerformanceMetricConfiguration : IEntityTypeConfiguration<PerformanceMetric>
{
    public void Configure(EntityTypeBuilder<PerformanceMetric> builder)
    {
        builder.HasKey(p => p.Id);
        
        builder.Property(p => p.Punctuality).HasPrecision(5, 2);
        builder.Property(p => p.Productivity).HasPrecision(5, 2);
        builder.Property(p => p.CustomerRating).HasPrecision(5, 2);
        builder.Property(p => p.Notes).HasMaxLength(1000);
        
        builder.HasOne(p => p.Staff)
            .WithMany(s => s.PerformanceMetrics)
            .HasForeignKey(p => p.StaffId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
