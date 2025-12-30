namespace Article.API.Models
{
    public class ClientArticle
    {
        public int Id { get; set; }
        public int ClientId { get; set; }
        public int ArticleId { get; set; }
        public string SerialNumber { get; set; } = string.Empty;
        public DateTime PurchaseDate { get; set; }
        public DateTime WarrantyEndDate { get; set; }
        public bool IsUnderWarranty { get; set; } = true;
        public string? Notes { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public Article Article { get; set; } = null!;
    }
}