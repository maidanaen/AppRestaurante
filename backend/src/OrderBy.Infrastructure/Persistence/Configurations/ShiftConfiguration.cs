using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enumerations;

namespace OrderBy.Infrastructure.Persistence.Configurations;

public class ShiftConfiguration : IEntityTypeConfiguration<Shift>
{
    public void Configure(EntityTypeBuilder<Shift> builder)
    {
        builder.HasKey(s => s.Id);
        
        builder.HasOne(s => s.Staff)
            .WithMany(st => st.Shifts)
            .HasForeignKey(s => s.StaffId)
            .OnDelete(DeleteBehavior.Restrict);
        
        builder.HasOne(s => s.Schedule)
            .WithMany(sc => sc.Shifts)
            .HasForeignKey(s => s.ScheduleId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
