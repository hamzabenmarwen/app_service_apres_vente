using System.ComponentModel.DataAnnotations;

namespace Client.API.DTOs
{
    public class CreateClientRequest
    {
        [Required(ErrorMessage = "L'ID utilisateur est requis")]
        public int UserId { get; set; }

        [Required(ErrorMessage = "L'adresse est requise")]
        [MaxLength(500)]
        public string Address { get; set; } = string.Empty;

        [Required(ErrorMessage = "La ville est requise")]
        [MaxLength(100)]
        public string City { get; set; } = string.Empty;

        [Required(ErrorMessage = "Le code postal est requis")]
        [MaxLength(10)]
        public string PostalCode { get; set; } = string.Empty;
    }

    public class UpdateClientRequest
    {
        [MaxLength(500)]
        public string? Address { get; set; }

        [MaxLength(100)]
        public string? City { get; set; }

        [MaxLength(10)]
        public string? PostalCode { get; set; }
    }

    public class ClientDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string PostalCode { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public int TotalReclamations { get; set; }
    }
}