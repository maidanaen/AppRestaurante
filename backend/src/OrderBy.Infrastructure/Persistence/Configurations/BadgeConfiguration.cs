using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enumerations;

namespace OrderBy.Infrastructure.Persistence.Configurations;

public class BadgeConfiguration : IEntityTypeConfiguration<Badge>
{
    public void Configure(EntityTypeBuilder<Badge> builder)
    {
        builder.HasKey(b => b.Id);
        
        builder.Property(b => b.Description).HasMaxLength(500);
        
        builder.HasOne(b => b.Staff)
            .WithMany(s => s.Badges)
            .HasForeignKey(b => b.StaffId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
