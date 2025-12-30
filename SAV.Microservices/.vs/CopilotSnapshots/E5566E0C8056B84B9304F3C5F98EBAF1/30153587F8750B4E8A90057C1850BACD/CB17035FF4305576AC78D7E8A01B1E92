using Ocelot.DependencyInjection;
using Ocelot.Middleware;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Configuration.AddJsonFile("ocelot.json", optional: false, reloadOnChange: true);

var jwtKey = "VotreCleSecreteTresLongueEtSecurisee123456789ABCDEFGH";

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
        message = "API Gateway SAV - En ligne",
        version = "1.0",
        timestamp = DateTime.UtcNow,
        routes = new[]
        {
            "/auth/* → Auth.API (Port 5001)",
            "/clients/* → Client.API (Port 5002)",
            "/reclamations/* → Client.API (Port 5002)",
            "/articles/* → Article.API (Port 5003)",
            "/client-articles/* → Article.API (Port 5003)",
            "/interventions/* → Intervention.API (Port 5004)"
        },
        health = new
        {
            authApi = "http://localhost:5001/api/Auth",
            clientApi = "http://localhost:5002/api/Clients",
            articleApi = "http://localhost:5003/api/Articles",
            interventionApi = "http://localhost:5004/api/Interventions"
        }
    });
});

await app.UseOcelot();

app.Run();