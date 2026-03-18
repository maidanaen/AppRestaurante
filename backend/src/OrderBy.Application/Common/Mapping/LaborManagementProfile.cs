using AutoMapper;
using OrderBy.Application.Features.LaborManagement.DTOs;
using OrderBy.Domain.Entities;

namespace OrderBy.Application.Common.Mapping;

public class LaborManagementProfile : Profile
{
    public LaborManagementProfile()
    {
        CreateMap<Staff, StaffDto>()
            .ForMember(d => d.UserName, opt => opt.MapFrom(s => s.User.Name));
        
        CreateMap<CreateStaffDto, Staff>();
        
        CreateMap<Shift, ShiftDto>();
        CreateMap<CreateShiftDto, Shift>();
        
        CreateMap<PerformanceMetric, PerformanceMetricDto>();
        CreateMap<CreatePerformanceMetricDto, PerformanceMetric>();
        
        CreateMap<Badge, BadgeDto>()
            .ForMember(d => d.BadgeType, opt => opt.MapFrom(s => s.Type.ToString()));
    }
}
