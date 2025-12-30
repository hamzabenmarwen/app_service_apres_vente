using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Article.API.Data;
using Article.API.DTOs;
using Article.API.Models;
using System.Security.Claims;

namespace Article.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ClientArticlesController : ControllerBase
    {
        private readonly ArticleDbContext _context;
        private readonly ILogger<ClientArticlesController> _logger;

        public ClientArticlesController(ArticleDbContext context, ILogger<ClientArticlesController> logger)
        {
            _context = context;
            _logger = logger;
        }

        [HttpPost]
        public async Task<ActionResult<ClientArticleDto>> CreateClientArticle(CreateClientArticleRequest request)
        {
            try
            {
                var article = await _context.Articles.FindAsync(request.ArticleId);
                if (article == null)
                {
                    return BadRequest(new { message = "Article non trouvé" });
                }

                if (await _context.ClientArticles.AnyAsync(ca => ca.SerialNumber == request.SerialNumber))
                {
                    return BadRequest(new { message = "Ce numéro de série existe déjà" });
                }

                var warrantyEndDate = request.PurchaseDate.AddMonths(article.WarrantyMonths);
                var isUnderWarranty = DateTime.UtcNow <= warrantyEndDate;

                var clientArticle = new ClientArticle
                {
                    ClientId = request.ClientId,
                    ArticleId = request.ArticleId,
                    SerialNumber = request.SerialNumber,
                    PurchaseDate = request.PurchaseDate,
                    WarrantyEndDate = warrantyEndDate,
                    IsUnderWarranty = isUnderWarranty,
                    Notes = request.Notes,
                    CreatedAt = DateTime.UtcNow
                };

                _context.ClientArticles.Add(clientArticle);
                await _context.SaveChangesAsync();

                var result = await _context.ClientArticles
                    .Include(ca => ca.Article)
                    .FirstAsync(ca => ca.Id == clientArticle.Id);

                return CreatedAtAction(nameof(GetClientArticle), new { id = clientArticle.Id }, MapToDto(result));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating client article");
                return StatusCode(500, new { message = "Erreur lors de la création" });
            }
        }

        [HttpGet("my-articles")]
        public async Task<ActionResult<IEnumerable<ClientArticleDto>>> GetMyArticles()
        {
            // Get the user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                              ?? User.FindFirst("sub")?.Value
                              ?? User.FindFirst("userId")?.Value;
            
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { message = "Utilisateur non authentifié" });
            }

            var clientArticles = await _context.ClientArticles
                .Include(ca => ca.Article)
                .Where(ca => ca.ClientId == userId)
                .OrderByDescending(ca => ca.PurchaseDate)
                .ToListAsync();

            return Ok(clientArticles.Select(MapToDto));
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<ClientArticleDto>> GetClientArticle(int id)
        {
            var clientArticle = await _context.ClientArticles
                .Include(ca => ca.Article)
                .FirstOrDefaultAsync(ca => ca.Id == id);

            if (clientArticle == null) return NotFound();
            return Ok(MapToDto(clientArticle));
        }

        [HttpGet("client/{clientId}")]
        public async Task<ActionResult<IEnumerable<ClientArticleDto>>> GetClientArticlesByClient(int clientId)
        {
            var clientArticles = await _context.ClientArticles
                .Include(ca => ca.Article)
                .Where(ca => ca.ClientId == clientId)
                .OrderByDescending(ca => ca.PurchaseDate)
                .ToListAsync();

            return Ok(clientArticles.Select(MapToDto));
        }

        [HttpGet("serial/{serialNumber}")]
        public async Task<ActionResult<ClientArticleDto>> GetClientArticleBySerial(string serialNumber)
        {
            var clientArticle = await _context.ClientArticles
                .Include(ca => ca.Article)
                .FirstOrDefaultAsync(ca => ca.SerialNumber == serialNumber);

            if (clientArticle == null) return NotFound();
            return Ok(MapToDto(clientArticle));
        }

        [HttpGet("warranty-status/{id}")]
        public async Task<ActionResult<object>> CheckWarrantyStatus(int id)
        {
            var clientArticle = await _context.ClientArticles
                .Include(ca => ca.Article)
                .FirstOrDefaultAsync(ca => ca.Id == id);

            if (clientArticle == null) return NotFound();

            var isUnderWarranty = DateTime.UtcNow <= clientArticle.WarrantyEndDate;

            return Ok(new
            {
                clientArticleId = clientArticle.Id,
                serialNumber = clientArticle.SerialNumber,
                articleName = clientArticle.Article.Name,
                purchaseDate = clientArticle.PurchaseDate,
                warrantyEndDate = clientArticle.WarrantyEndDate,
                isUnderWarranty = isUnderWarranty,
                daysRemaining = isUnderWarranty ? (clientArticle.WarrantyEndDate - DateTime.UtcNow).Days : 0
            });
        }

        [HttpPut("{id}/update-warranty")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<IActionResult> UpdateWarrantyStatus(int id)
        {
            var clientArticle = await _context.ClientArticles.FindAsync(id);
            if (clientArticle == null) return NotFound();

            clientArticle.IsUnderWarranty = DateTime.UtcNow <= clientArticle.WarrantyEndDate;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<IActionResult> DeleteClientArticle(int id)
        {
            var clientArticle = await _context.ClientArticles.FindAsync(id);
            if (clientArticle == null) return NotFound();

            _context.ClientArticles.Remove(clientArticle);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private static ClientArticleDto MapToDto(ClientArticle clientArticle)
        {
            return new ClientArticleDto
            {
                Id = clientArticle.Id,
                ClientId = clientArticle.ClientId,
                ArticleId = clientArticle.ArticleId,
                SerialNumber = clientArticle.SerialNumber,
                PurchaseDate = clientArticle.PurchaseDate,
                WarrantyEndDate = clientArticle.WarrantyEndDate,
                IsUnderWarranty = clientArticle.IsUnderWarranty,
                Notes = clientArticle.Notes,
                Article = clientArticle.Article != null ? new ArticleDto
                {
                    Id = clientArticle.Article.Id,
                    Name = clientArticle.Article.Name,
                    Reference = clientArticle.Article.Reference,
                    Description = clientArticle.Article.Description,
                    Category = clientArticle.Article.Category.ToString(),
                    Price = clientArticle.Article.Price,
                    WarrantyMonths = clientArticle.Article.WarrantyMonths,
                    IsActive = clientArticle.Article.IsActive,
                    CreatedAt = clientArticle.Article.CreatedAt
                } : null
            };
        }
    }
}