namespace Article.API.Models
{
    public class Article
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Reference { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public ArticleCategory Category { get; set; }
        public decimal Price { get; set; }
        public int WarrantyMonths { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
        public ICollection<ClientArticle> ClientArticles { get; set; } = new List<ClientArticle>();
    }

    public enum ArticleCategory
    {
        Radiateur = 0,
        Chaudiere = 1,
        Robinetterie = 2,
        Sanitaire = 3,
        Accessoires = 4
    }
}