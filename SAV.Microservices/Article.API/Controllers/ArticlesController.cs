using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Article.API.Data;
using Article.API.DTOs;
using Article.API.Models;

namespace Article.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ArticlesController : ControllerBase
    {
        private readonly ArticleDbContext _context;
        private readonly ILogger<ArticlesController> _logger;

        public ArticlesController(ArticleDbContext context, ILogger<ArticlesController> logger)
        {
            _context = context;
            _logger = logger;
        }

        [HttpPost]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<ArticleDto>> CreateArticle(CreateArticleRequest request)
        {
            try
            {
                if (await _context.Articles.AnyAsync(a => a.Reference == request.Reference))
                {
                    return BadRequest(new { message = "Cette référence existe déjà" });
                }

                var article = new Models.Article
                {
                    Name = request.Name,
                    Reference = request.Reference,
                    Description = request.Description,
                    Category = request.Category,
                    Price = request.Price,
                    WarrantyMonths = request.WarrantyMonths,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Articles.Add(article);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetArticle), new { id = article.Id }, MapToDto(article));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating article");
                return StatusCode(500, new { message = "Erreur lors de la création de l'article" });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ArticleDto>> GetArticle(int id)
        {
            var article = await _context.Articles.FindAsync(id);
            if (article == null) return NotFound();
            return Ok(MapToDto(article));
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ArticleDto>>> GetArticles(
            [FromQuery] ArticleCategory? category = null,
            [FromQuery] bool? isActive = null)
        {
            var query = _context.Articles.AsQueryable();

            if (category.HasValue) query = query.Where(a => a.Category == category.Value);
            if (isActive.HasValue) query = query.Where(a => a.IsActive == isActive.Value);

            var articles = await query.OrderBy(a => a.Name).ToListAsync();
            return Ok(articles.Select(MapToDto));
        }

        [HttpGet("reference/{reference}")]
        public async Task<ActionResult<ArticleDto>> GetArticleByReference(string reference)
        {
            var article = await _context.Articles.FirstOrDefaultAsync(a => a.Reference == reference);
            if (article == null) return NotFound();
            return Ok(MapToDto(article));
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<IActionResult> UpdateArticle(int id, UpdateArticleRequest request)
        {
            var article = await _context.Articles.FindAsync(id);
            if (article == null) return NotFound();

            if (!string.IsNullOrWhiteSpace(request.Name)) article.Name = request.Name;
            if (!string.IsNullOrWhiteSpace(request.Description)) article.Description = request.Description;
            if (request.Category.HasValue) article.Category = request.Category.Value;
            if (request.Price.HasValue) article.Price = request.Price.Value;
            if (request.WarrantyMonths.HasValue) article.WarrantyMonths = request.WarrantyMonths.Value;
            if (request.IsActive.HasValue) article.IsActive = request.IsActive.Value;

            article.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<IActionResult> DeleteArticle(int id)
        {
            var article = await _context.Articles.FindAsync(id);
            if (article == null) return NotFound();

            var hasClientArticles = await _context.ClientArticles.AnyAsync(ca => ca.ArticleId == id);
            if (hasClientArticles)
            {
                return BadRequest(new { message = "Impossible de supprimer cet article car il est lié à des clients" });
            }

            _context.Articles.Remove(article);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private static ArticleDto MapToDto(Models.Article article)
        {
            return new ArticleDto
            {
                Id = article.Id,
                Name = article.Name,
                Reference = article.Reference,
                Description = article.Description,
                Category = article.Category.ToString(),
                Price = article.Price,
                WarrantyMonths = article.WarrantyMonths,
                IsActive = article.IsActive,
                CreatedAt = article.CreatedAt
            };
        }
    }
}