using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Client.API.Data;
using Client.API.DTOs;
using Client.API.Models;
using System.Security.Claims;

namespace Client.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ReclamationsController : ControllerBase
    {
        private readonly ClientDbContext _context;
        private readonly ILogger<ReclamationsController> _logger;

        public ReclamationsController(ClientDbContext context, ILogger<ReclamationsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.Parse(userIdClaim ?? "0");
        }

        [HttpPost]
        public async Task<ActionResult<ReclamationDto>> CreateReclamation(CreateReclamationRequest request)
        {
            try
            {
                var userId = GetCurrentUserId();
                var client = await _context.Clients.FirstOrDefaultAsync(c => c.UserId == userId);

                if (client == null)
                {
                    return BadRequest(new { message = "Vous devez d'abord créer un profil client" });
                }

                var reclamation = new Reclamation
                {
                    ClientId = client.Id,
                    ArticleId = request.ArticleId,
                    Title = request.Title,
                    Description = request.Description,
                    Priority = request.Priority,
                    Status = ReclamationStatus.EnAttente,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Reclamations.Add(reclamation);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetReclamation), new { id = reclamation.Id }, MapToDto(reclamation));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating reclamation");
                return StatusCode(500, new { message = "Erreur lors de la création de la réclamation" });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ReclamationDto>> GetReclamation(int id)
        {
            var reclamation = await _context.Reclamations.Include(r => r.Client).FirstOrDefaultAsync(r => r.Id == id);
            if (reclamation == null) return NotFound();

            var userId = GetCurrentUserId();
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            if (reclamation.Client.UserId != userId && userRole != "ResponsableSAV")
            {
                return Forbid();
            }

            return Ok(MapToDto(reclamation));
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ReclamationDto>>> GetReclamations(
            [FromQuery] ReclamationStatus? status = null,
            [FromQuery] ReclamationPriority? priority = null,
            [FromQuery] bool myReclamations = false)
        {
            var query = _context.Reclamations.Include(r => r.Client).AsQueryable();

            var userId = GetCurrentUserId();
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            // Clients can only see their own reclamations
            // ResponsableSAV can see all reclamations (or filter by myReclamations if needed)
            if (userRole != "ResponsableSAV" || myReclamations)
            {
                var client = await _context.Clients.FirstOrDefaultAsync(c => c.UserId == userId);
                if (client != null) query = query.Where(r => r.ClientId == client.Id);
                else return Ok(new List<ReclamationDto>());
            }

            if (status.HasValue) query = query.Where(r => r.Status == status.Value);
            if (priority.HasValue) query = query.Where(r => r.Priority == priority.Value);

            var reclamations = await query.OrderByDescending(r => r.CreatedAt).ToListAsync();
            return Ok(reclamations.Select(MapToDto));
        }

        [HttpPut("{id}/status")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<IActionResult> UpdateStatus(int id, UpdateReclamationStatusRequest request)
        {
            var reclamation = await _context.Reclamations.FindAsync(id);
            if (reclamation == null) return NotFound();

            reclamation.Status = request.Status;
            reclamation.ResponseNote = request.ResponseNote;
            reclamation.UpdatedAt = DateTime.UtcNow;

            if (request.Status == ReclamationStatus.Resolue)
            {
                reclamation.ResolvedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("stats")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<ReclamationStatsDto>> GetStats()
        {
            var totalReclamations = await _context.Reclamations.CountAsync();
            var resolues = await _context.Reclamations.CountAsync(r => r.Status == ReclamationStatus.Resolue);

            var stats = new ReclamationStatsDto
            {
                TotalReclamations = totalReclamations,
                EnAttente = await _context.Reclamations.CountAsync(r => r.Status == ReclamationStatus.EnAttente),
                EnCours = await _context.Reclamations.CountAsync(r => r.Status == ReclamationStatus.EnCours),
                Resolues = resolues,
                Rejetees = await _context.Reclamations.CountAsync(r => r.Status == ReclamationStatus.Rejetee),
                InterventionsProgrammees = await _context.Reclamations.CountAsync(r => r.Status == ReclamationStatus.InterventionProgrammee),
                TauxResolution = totalReclamations > 0 ? Math.Round((double)resolues / totalReclamations * 100, 2) : 0
            };

            return Ok(stats);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteReclamation(int id)
        {
            var reclamation = await _context.Reclamations.Include(r => r.Client).FirstOrDefaultAsync(r => r.Id == id);
            if (reclamation == null) return NotFound();

            var userId = GetCurrentUserId();
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            if (reclamation.Client.UserId != userId && userRole != "ResponsableSAV")
            {
                return Forbid();
            }

            _context.Reclamations.Remove(reclamation);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private static ReclamationDto MapToDto(Reclamation reclamation)
        {
            return new ReclamationDto
            {
                Id = reclamation.Id,
                ClientId = reclamation.ClientId,
                ArticleId = reclamation.ArticleId,
                Title = reclamation.Title,
                Description = reclamation.Description,
                Status = reclamation.Status.ToString(),
                Priority = reclamation.Priority.ToString(),
                CreatedAt = reclamation.CreatedAt,
                UpdatedAt = reclamation.UpdatedAt,
                ResolvedAt = reclamation.ResolvedAt,
                ResponseNote = reclamation.ResponseNote,
                Client = reclamation.Client != null ? new ClientDto
                {
                    Id = reclamation.Client.Id,
                    UserId = reclamation.Client.UserId,
                    Address = reclamation.Client.Address,
                    City = reclamation.Client.City,
                    PostalCode = reclamation.Client.PostalCode,
                    CreatedAt = reclamation.Client.CreatedAt
                } : null
            };
        }
    }
}