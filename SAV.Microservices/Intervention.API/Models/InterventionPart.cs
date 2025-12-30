namespace Intervention.API.Models
{
    public class InterventionPart
    {
        public int Id { get; set; }
        public int InterventionId { get; set; }
        public string PartName { get; set; } = string.Empty;
        public string PartReference { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
        public Intervention Intervention { get; set; } = null!;
    }
}