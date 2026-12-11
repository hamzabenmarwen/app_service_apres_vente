using Ocelot.DependencyInjection;
using Ocelot.Middleware;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Logging.AddConsole();
builder.Logging.SetMinimumLevel(LogLevel.Information);

builder.Configuration
    .AddJsonFile("ocelot.json", optional: false, reloadOnChange: true)
    .AddJsonFile($"ocelot.{builder.Environment.EnvironmentName}.json", optional: true, reloadOnChange: true);

var jwtKey = builder.Configuration["Jwt:Key"] ?? "VotreCleSecreteTresLongueEtSecurisee123456789ABCDEFGH";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer("Bearer", options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateIssuer = true,
            ValidIssuer = "SAV-Auth-API",
            ValidateAudience = true,
            ValidAudience = "SAV-Client-App",
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

builder.Services.AddOcelot();

var app = builder.Build();

app.UseCors("AllowAll");

app.MapGet("/", async context =>
{
    await context.Response.WriteAsJsonAsync(new
    {
        message = "API Gateway SAV",
        status = "Running",
        version = "1.0",
        timestamp = DateTime.UtcNow,
        routes = new
        {
            auth = new[]
            {
                "POST /auth/login → https://localhost:7001/api/Auth/login",
                "POST /auth/register → https://localhost:7001/api/Auth/register"
            },
            clients = new[]
            {
                "GET /clients → https://localhost:7002/api/Clients",
                "POST /clients → https://localhost:7002/api/Clients"
            },
            reclamations = new[]
            {
                "GET /reclamations → https://localhost:7002/api/Reclamations",
                "POST /reclamations → https://localhost:7002/api/Reclamations"
            },
            articles = new[]
            {
                "GET /articles → https://localhost:7003/api/Articles",
                "POST /articles → https://localhost:7003/api/Articles"
            },
            interventions = new[]
            {
                "GET /interventions → https://localhost:7004/api/Interventions",
                "POST /interventions → https://localhost:7004/api/Interventions"
            }
        }
    });
});

await app.UseOcelot();

app.Run();