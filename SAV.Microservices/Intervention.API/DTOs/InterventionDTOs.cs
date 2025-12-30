using System.ComponentModel.DataAnnotations;
using Intervention.API.Models;

namespace Intervention.API.DTOs
{
    public class CreateInterventionRequest
    {
        [Required]
        public int ReclamationId { get; set; }

        [Required]
        public int TechnicianId { get; set; }

        [Required]
        public int ClientArticleId { get; set; }

        [Required]
        public int ClientId { get; set; }

        [Required]
        public DateTime ScheduledDate { get; set; }

        [Required]
        [MaxLength(1000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        public bool IsUnderWarranty { get; set; }
    }

    public class UpdateInterventionRequest
    {
        public DateTime? ScheduledDate { get; set; }
        public InterventionStatus? Status { get; set; }

        [MaxLength(2000)]
        public string? TechnicianNotes { get; set; }

        public decimal? LaborCost { get; set; }
    }

    public class CompleteInterventionRequest
    {
        [Required]
        [MaxLength(2000)]
        public string TechnicianNotes { get; set; } = string.Empty;

        public decimal LaborCost { get; set; }
        public List<InterventionPartRequest> Parts { get; set; } = new List<InterventionPartRequest>();
    }

    public class InterventionPartRequest
    {
        [Required]
        [MaxLength(200)]
        public string PartName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string PartReference { get; set; } = string.Empty;

        [Required]
        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }

        [Required]
        [Range(0.01, double.MaxValue)]
        public decimal UnitPrice { get; set; }
    }

    public class InterventionDto
    {
        public int Id { get; set; }
        public int ReclamationId { get; set; }
        public int TechnicianId { get; set; }
        public int ClientArticleId { get; set; }
        public DateTime ScheduledDate { get; set; }
        public DateTime? CompletedDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string? TechnicianNotes { get; set; }
        public bool IsUnderWarranty { get; set; }
        public decimal? LaborCost { get; set; }
        public decimal? PartsCost { get; set; }
        public decimal? TotalCost { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<InterventionPartDto> Parts { get; set; } = new List<InterventionPartDto>();
    }

    public class InterventionPartDto
    {
        public int Id { get; set; }
        public string PartName { get; set; } = string.Empty;
        public string PartReference { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
    }

    public class InterventionStatsDto
    {
        public int TotalInterventions { get; set; }
        public int Programmees { get; set; }
        public int EnCours { get; set; }
        public int Terminees { get; set; }
        public int Annulees { get; set; }
        public int SousGarantie { get; set; }
        public int HorsGarantie { get; set; }
        public decimal TotalRevenue { get; set; }
    }
}