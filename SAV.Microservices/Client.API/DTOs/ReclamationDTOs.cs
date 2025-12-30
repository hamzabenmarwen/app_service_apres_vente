using System.ComponentModel.DataAnnotations;
using Client.API.Models;

namespace Client.API.DTOs
{
    public class CreateReclamationRequest
    {
        [Required(ErrorMessage = "L'ID de l'article est requis")]
        public int ArticleId { get; set; }

        [Required(ErrorMessage = "Le titre est requis")]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required(ErrorMessage = "La description est requise")]
        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        public ReclamationPriority Priority { get; set; } = ReclamationPriority.Normale;
    }

    public class UpdateReclamationStatusRequest
    {
        [Required(ErrorMessage = "Le statut est requis")]
        public ReclamationStatus Status { get; set; }

        [MaxLength(1000)]
        public string? ResponseNote { get; set; }
    }

    public class ReclamationDto
    {
        public int Id { get; set; }
        public int ClientId { get; set; }
        public int ArticleId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public DateTime? ResolvedAt { get; set; }
        public string? ResponseNote { get; set; }
        public ClientDto? Client { get; set; }
    }

    public class ReclamationStatsDto
    {
        public int TotalReclamations { get; set; }
        public int EnAttente { get; set; }
        public int EnCours { get; set; }
        public int Resolues { get; set; }
        public int Rejetees { get; set; }
        public int InterventionsProgrammees { get; set; }
        public double TauxResolution { get; set; }
    }
}