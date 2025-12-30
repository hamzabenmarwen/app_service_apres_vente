namespace Client.API.Models
{
    public class Reclamation
    {
        public int Id { get; set; }
        public int ClientId { get; set; }
        public int ArticleId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public ReclamationStatus Status { get; set; } = ReclamationStatus.EnAttente;
        public ReclamationPriority Priority { get; set; } = ReclamationPriority.Normale;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
        public DateTime? ResolvedAt { get; set; }
        public string? ResponseNote { get; set; }
        public ClientInfo Client { get; set; } = null!;
    }

    public enum ReclamationStatus
    {
        EnAttente = 0,
        EnCours = 1,
        Resolue = 2,
        Rejetee = 3,
        InterventionProgrammee = 4
    }

    public enum ReclamationPriority
    {
        Basse = 0,
        Normale = 1,
        Haute = 2,
        Urgente = 3
    }
}