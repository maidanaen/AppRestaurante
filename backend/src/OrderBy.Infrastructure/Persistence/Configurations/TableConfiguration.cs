using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using OrderBy.Domain.Entities;

namespace OrderBy.Infrastructure.Persistence.Configurations;

public class TableConfiguration : IEntityTypeConfiguration<Table>
{
    public void Configure(EntityTypeBuilder<Table> builder)
    {
        builder.HasKey(t => t.Id);
        builder.Property(t => t.QrCode).IsRequired().HasMaxLength(50);
        builder.HasIndex(t => t.QrCode).IsUnique();
        
        builder.HasOne<Section>()
            .WithMany(s => s.Tables)
            .HasForeignKey(t => t.SectionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
