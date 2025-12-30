namespace Client.API.Models
{
    public class ClientInfo
    {
        public int Id { get; set; }
        public int UserId { get; set; } // Référence à Auth.API
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string PostalCode { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }

        // Navigation property
        public ICollection<Reclamation> Reclamations { get; set; } = new List<Reclamation>();
    }
}