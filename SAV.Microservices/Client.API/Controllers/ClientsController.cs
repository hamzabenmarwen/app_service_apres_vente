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
    public class ClientsController : ControllerBase
    {
        private readonly ClientDbContext _context;
        private readonly ILogger<ClientsController> _logger;

        public ClientsController(ClientDbContext context, ILogger<ClientsController> logger)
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
        public async Task<ActionResult<ClientDto>> CreateClient(CreateClientRequest request)
        {
            try
            {
                if (await _context.Clients.AnyAsync(c => c.UserId == request.UserId))
                {
                    return BadRequest(new { message = "Un profil client existe déjà pour cet utilisateur" });
                }

                var client = new ClientInfo
                {
                    UserId = request.UserId,
                    Address = request.Address,
                    City = request.City,
                    PostalCode = request.PostalCode,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Clients.Add(client);
                await _context.SaveChangesAsync();

                var clientDto = await MapToDto(client);
                return CreatedAtAction(nameof(GetClient), new { id = client.Id }, clientDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating client");
                return StatusCode(500, new { message = "Erreur lors de la création du profil" });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ClientDto>> GetClient(int id)
        {
            var client = await _context.Clients.Include(c => c.Reclamations).FirstOrDefaultAsync(c => c.Id == id);
            if (client == null) return NotFound();
            return Ok(await MapToDto(client));
        }

        [HttpGet("by-user/{userId}")]
        public async Task<ActionResult<ClientDto>> GetClientByUserId(int userId)
        {
            var client = await _context.Clients.Include(c => c.Reclamations).FirstOrDefaultAsync(c => c.UserId == userId);
            if (client == null) return NotFound();
            return Ok(await MapToDto(client));
        }

        [HttpGet("me")]
        public async Task<ActionResult<ClientDto>> GetMyProfile()
        {
            var userId = GetCurrentUserId();
            var client = await _context.Clients.Include(c => c.Reclamations).FirstOrDefaultAsync(c => c.UserId == userId);
            if (client == null) return NotFound();
            return Ok(await MapToDto(client));
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateClient(int id, UpdateClientRequest request)
        {
            var client = await _context.Clients.FindAsync(id);
            if (client == null) return NotFound();

            var userId = GetCurrentUserId();
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            if (client.UserId != userId && userRole != "ResponsableSAV")
            {
                return Forbid();
            }

            if (!string.IsNullOrWhiteSpace(request.Address)) client.Address = request.Address;
            if (!string.IsNullOrWhiteSpace(request.City)) client.City = request.City;
            if (!string.IsNullOrWhiteSpace(request.PostalCode)) client.PostalCode = request.PostalCode;

            client.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<IEnumerable<ClientDto>>> GetAllClients([FromQuery] string? city = null)
        {
            var query = _context.Clients.Include(c => c.Reclamations).AsQueryable();

            if (!string.IsNullOrWhiteSpace(city))
            {
                query = query.Where(c => c.City.ToLower().Contains(city.ToLower()));
            }

            var clients = await query.OrderByDescending(c => c.CreatedAt).ToListAsync();
            var clientDtos = new List<ClientDto>();

            foreach (var client in clients)
            {
                clientDtos.Add(await MapToDto(client));
            }

            return Ok(clientDtos);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<IActionResult> DeleteClient(int id)
        {
            var client = await _context.Clients.FindAsync(id);
            if (client == null) return NotFound();

            _context.Clients.Remove(client);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private async Task<ClientDto> MapToDto(ClientInfo client)
        {
            var reclamationsCount = await _context.Reclamations.CountAsync(r => r.ClientId == client.Id);

            return new ClientDto
            {
                Id = client.Id,
                UserId = client.UserId,
                Address = client.Address,
                City = client.City,
                PostalCode = client.PostalCode,
                CreatedAt = client.CreatedAt,
                UpdatedAt = client.UpdatedAt,
                TotalReclamations = reclamationsCount
            };
        }
    }
}