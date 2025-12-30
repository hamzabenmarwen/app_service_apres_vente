using Article.API.Models;
using System.ComponentModel.DataAnnotations;

namespace Article.API.DTOs
{
    public class CreateArticleRequest
    {
        [Required(ErrorMessage = "Le nom est requis")]
        [MaxLength(200)]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "La référence est requise")]
        [MaxLength(100)]
        public string Reference { get; set; } = string.Empty;

        [MaxLength(1000)]
        public string Description { get; set; } = string.Empty;

        [Required(ErrorMessage = "La catégorie est requise")]
        public ArticleCategory Category { get; set; }

        [Required(ErrorMessage = "Le prix est requis")]
        [Range(0.01, double.MaxValue, ErrorMessage = "Le prix doit être supérieur à 0")]
        public decimal Price { get; set; }

        [Required(ErrorMessage = "La durée de garantie est requise")]
        [Range(0, 120, ErrorMessage = "La garantie doit être entre 0 et 120 mois")]
        public int WarrantyMonths { get; set; }
    }

    public class UpdateArticleRequest
    {
        [MaxLength(200)]
        public string? Name { get; set; }

        [MaxLength(1000)]
        public string? Description { get; set; }

        public ArticleCategory? Category { get; set; }

        [Range(0.01, double.MaxValue)]
        public decimal? Price { get; set; }

        [Range(0, 120)]
        public int? WarrantyMonths { get; set; }

        public bool? IsActive { get; set; }
    }

    public class ArticleDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Reference { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int WarrantyMonths { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CreateClientArticleRequest
    {
        [Required(ErrorMessage = "L'ID du client est requis")]
        public int ClientId { get; set; }

        [Required(ErrorMessage = "L'ID de l'article est requis")]
        public int ArticleId { get; set; }

        [Required(ErrorMessage = "Le numéro de série est requis")]
        [MaxLength(100)]
        public string SerialNumber { get; set; } = string.Empty;

        [Required(ErrorMessage = "La date d'achat est requise")]
        public DateTime PurchaseDate { get; set; }

        [MaxLength(500)]
        public string? Notes { get; set; }
    }

    public class ClientArticleDto
    {
        public int Id { get; set; }
        public int ClientId { get; set; }
        public int ArticleId { get; set; }
        public string SerialNumber { get; set; } = string.Empty;
        public DateTime PurchaseDate { get; set; }
        public DateTime WarrantyEndDate { get; set; }
        public bool IsUnderWarranty { get; set; }
        public string? Notes { get; set; }
        public ArticleDto? Article { get; set; }
    }
}