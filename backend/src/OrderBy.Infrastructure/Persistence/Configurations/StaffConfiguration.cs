using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enumerations;

namespace OrderBy.Infrastructure.Persistence.Configurations;

public class StaffConfiguration : IEntityTypeConfiguration<Staff>
{
    public void Configure(EntityTypeBuilder<Staff> builder)
    {
        builder.HasKey(s => s.Id);
        
        builder.Property(s => s.Skills).HasMaxLength(500);
        builder.Property(s => s.Availability).HasMaxLength(500);
        builder.Property(s => s.HourlyRate).HasPrecision(18, 2);
        
        builder.HasOne(s => s.User)
            .WithMany()
            .HasForeignKey(s => s.UserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
