namespace Intervention.API.Models
{
    public class Intervention
    {
        public int Id { get; set; }
        public int ReclamationId { get; set; }
        public int TechnicianId { get; set; }
        public int ClientArticleId { get; set; }
        public int ClientId { get; set; }  // Added to track which client owns this intervention
        public DateTime ScheduledDate { get; set; }
        public DateTime? CompletedDate { get; set; }
        public InterventionStatus Status { get; set; } = InterventionStatus.Programmee;
        public string Description { get; set; } = string.Empty;
        public string? TechnicianNotes { get; set; }
        public bool IsUnderWarranty { get; set; }
        public decimal? LaborCost { get; set; }
        public decimal? PartsCost { get; set; }
        public decimal? TotalCost { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
        public ICollection<InterventionPart> Parts { get; set; } = new List<InterventionPart>();
    }

    public enum InterventionStatus
    {
        Programmee = 0,
        EnCours = 1,
        Terminee = 2,
        Annulee = 3
    }
}