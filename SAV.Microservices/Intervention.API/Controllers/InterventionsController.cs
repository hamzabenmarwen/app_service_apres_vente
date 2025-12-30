using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Intervention.API.Data;
using Intervention.API.DTOs;
using Intervention.API.Models;
using System.Security.Claims;

namespace Intervention.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class InterventionsController : ControllerBase
    {
        private readonly InterventionDbContext _context;
        private readonly ILogger<InterventionsController> _logger;

        public InterventionsController(InterventionDbContext context, ILogger<InterventionsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        [HttpPost]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<InterventionDto>> CreateIntervention(CreateInterventionRequest request)
        {
            try
            {
                var intervention = new Models.Intervention
                {
                    ReclamationId = request.ReclamationId,
                    TechnicianId = request.TechnicianId,
                    ClientArticleId = request.ClientArticleId,
                    ClientId = request.ClientId,
                    ScheduledDate = request.ScheduledDate,
                    Description = request.Description,
                    IsUnderWarranty = request.IsUnderWarranty,
                    Status = InterventionStatus.Programmee,
                    LaborCost = request.IsUnderWarranty ? 0 : null,
                    PartsCost = 0,
                    TotalCost = 0,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Interventions.Add(intervention);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetIntervention), new { id = intervention.Id }, await MapToDto(intervention));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating intervention");
                return StatusCode(500, new { message = "Erreur lors de la création de l'intervention" });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<InterventionDto>> GetIntervention(int id)
        {
            var intervention = await _context.Interventions
                .Include(i => i.Parts)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (intervention == null) return NotFound();
            return Ok(await MapToDto(intervention));
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<InterventionDto>>> GetInterventions(
            [FromQuery] InterventionStatus? status = null,
            [FromQuery] int? technicianId = null,
            [FromQuery] bool? isUnderWarranty = null)
        {
            var query = _context.Interventions.Include(i => i.Parts).AsQueryable();

            // Get user role from JWT
            var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
            
            // Clients can only see their own interventions
            if (userRole != "ResponsableSAV")
            {
                var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
                                  ?? User.FindFirst("sub")?.Value
                                  ?? User.FindFirst("userId")?.Value;
                
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
                {
                    return Unauthorized(new { message = "Utilisateur non authentifié" });
                }
                
                query = query.Where(i => i.ClientId == userId);
            }

            if (status.HasValue) query = query.Where(i => i.Status == status.Value);
            if (technicianId.HasValue) query = query.Where(i => i.TechnicianId == technicianId.Value);
            if (isUnderWarranty.HasValue) query = query.Where(i => i.IsUnderWarranty == isUnderWarranty.Value);

            var interventions = await query.OrderByDescending(i => i.ScheduledDate).ToListAsync();
            var dtos = new List<InterventionDto>();

            foreach (var intervention in interventions)
            {
                dtos.Add(await MapToDto(intervention));
            }

            return Ok(dtos);
        }

        [HttpGet("reclamation/{reclamationId}")]
        public async Task<ActionResult<IEnumerable<InterventionDto>>> GetInterventionsByReclamation(int reclamationId)
        {
            var interventions = await _context.Interventions
                .Include(i => i.Parts)
                .Where(i => i.ReclamationId == reclamationId)
                .OrderByDescending(i => i.ScheduledDate)
                .ToListAsync();

            var dtos = new List<InterventionDto>();
            foreach (var intervention in interventions)
            {
                dtos.Add(await MapToDto(intervention));
            }

            return Ok(dtos);
        }

        [HttpGet("my")]
        public async Task<ActionResult<IEnumerable<InterventionDto>>> GetMyInterventions()
        {
            // Get the user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                              ?? User.FindFirst("sub")?.Value
                              ?? User.FindFirst("userId")?.Value;
            
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { message = "Utilisateur non authentifié" });
            }

            // Get interventions for this client (using ClientId stored on intervention)
            var interventions = await _context.Interventions
                .Include(i => i.Parts)
                .Where(i => i.ClientId == userId)
                .OrderByDescending(i => i.ScheduledDate)
                .ToListAsync();

            var dtos = new List<InterventionDto>();
            foreach (var intervention in interventions)
            {
                dtos.Add(await MapToDto(intervention));
            }

            return Ok(dtos);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<IActionResult> UpdateIntervention(int id, UpdateInterventionRequest request)
        {
            var intervention = await _context.Interventions.FindAsync(id);
            if (intervention == null) return NotFound();

            if (request.ScheduledDate.HasValue) intervention.ScheduledDate = request.ScheduledDate.Value;
            if (request.Status.HasValue) intervention.Status = request.Status.Value;
            if (request.TechnicianNotes != null) intervention.TechnicianNotes = request.TechnicianNotes;
            if (request.LaborCost.HasValue) intervention.LaborCost = request.LaborCost.Value;

            intervention.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPost("{id}/complete")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<IActionResult> CompleteIntervention(int id, CompleteInterventionRequest request)
        {
            var intervention = await _context.Interventions
                .Include(i => i.Parts)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (intervention == null) return NotFound();

            intervention.Status = InterventionStatus.Terminee;
            intervention.CompletedDate = DateTime.UtcNow;
            intervention.TechnicianNotes = request.TechnicianNotes;
            intervention.UpdatedAt = DateTime.UtcNow;

            if (!intervention.IsUnderWarranty)
            {
                intervention.LaborCost = request.LaborCost;

                decimal partsCost = 0;
                foreach (var partRequest in request.Parts)
                {
                    var totalPrice = partRequest.Quantity * partRequest.UnitPrice;
                    partsCost += totalPrice;

                    var part = new InterventionPart
                    {
                        InterventionId = intervention.Id,
                        PartName = partRequest.PartName,
                        PartReference = partRequest.PartReference,
                        Quantity = partRequest.Quantity,
                        UnitPrice = partRequest.UnitPrice,
                        TotalPrice = totalPrice
                    };

                    _context.InterventionParts.Add(part);
                }

                intervention.PartsCost = partsCost;
                intervention.TotalCost = intervention.LaborCost + partsCost;
            }
            else
            {
                intervention.LaborCost = 0;
                intervention.PartsCost = 0;
                intervention.TotalCost = 0;
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("{id}/cancel")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<IActionResult> CancelIntervention(int id)
        {
            var intervention = await _context.Interventions.FindAsync(id);
            if (intervention == null) return NotFound();

            intervention.Status = InterventionStatus.Annulee;
            intervention.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("stats")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<InterventionStatsDto>> GetStats()
        {
            var stats = new InterventionStatsDto
            {
                TotalInterventions = await _context.Interventions.CountAsync(),
                Programmees = await _context.Interventions.CountAsync(i => i.Status == InterventionStatus.Programmee),
                EnCours = await _context.Interventions.CountAsync(i => i.Status == InterventionStatus.EnCours),
                Terminees = await _context.Interventions.CountAsync(i => i.Status == InterventionStatus.Terminee),
                Annulees = await _context.Interventions.CountAsync(i => i.Status == InterventionStatus.Annulee),
                SousGarantie = await _context.Interventions.CountAsync(i => i.IsUnderWarranty),
                HorsGarantie = await _context.Interventions.CountAsync(i => !i.IsUnderWarranty),
                TotalRevenue = await _context.Interventions
                    .Where(i => i.Status == InterventionStatus.Terminee && !i.IsUnderWarranty)
                    .SumAsync(i => i.TotalCost ?? 0)
            };

            return Ok(stats);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<IActionResult> DeleteIntervention(int id)
        {
            var intervention = await _context.Interventions.FindAsync(id);
            if (intervention == null) return NotFound();

            _context.Interventions.Remove(intervention);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private async Task<InterventionDto> MapToDto(Models.Intervention intervention)
        {
            return new InterventionDto
            {
                Id = intervention.Id,
                ReclamationId = intervention.ReclamationId,
                TechnicianId = intervention.TechnicianId,
                ClientArticleId = intervention.ClientArticleId,
                ScheduledDate = intervention.ScheduledDate,
                CompletedDate = intervention.CompletedDate,
                Status = intervention.Status.ToString(),
                Description = intervention.Description,
                TechnicianNotes = intervention.TechnicianNotes,
                IsUnderWarranty = intervention.IsUnderWarranty,
                LaborCost = intervention.LaborCost,
                PartsCost = intervention.PartsCost,
                TotalCost = intervention.TotalCost,
                CreatedAt = intervention.CreatedAt,
                Parts = intervention.Parts.Select(p => new InterventionPartDto
                {
                    Id = p.Id,
                    PartName = p.PartName,
                    PartReference = p.PartReference,
                    Quantity = p.Quantity,
                    UnitPrice = p.UnitPrice,
                    TotalPrice = p.TotalPrice
                }).ToList()
            };
        }
    }
}