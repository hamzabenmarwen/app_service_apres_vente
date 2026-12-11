# SAV Microservices — Application Service Après-Vente

![.NET 8](https://img.shields.io/badge/.NET-8.0-512BD4)
![Ocelot](https://img.shields.io/badge/API%20Gateway-Ocelot-0A66C2)
![React](https://img.shields.io/badge/React-19-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6)
![SQL Server](https://img.shields.io/badge/SQL%20Server-EF%20Core%208-CC2927)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED)

Full-stack **After-Sales Service (SAV)** management platform built on a **microservices architecture** with **ASP.NET Core 8**, an **Ocelot API Gateway**, **4 isolated SQL Server databases** (Database-per-Service pattern via EF Core migrations), **JWT authentication**, and a **React + TypeScript + Material UI** frontend.

---

## Architecture

```mermaid
flowchart LR
    UI["React + TypeScript SPA\n(Vite / MUI / Tailwind)\n:3000"] --> GW["SAV.Gateway.Api\n(Ocelot + JWT Auth)\n:5050"]
    GW -->|"/auth/*"| AUTH["Auth.API\n:5001"]
    GW -->|"/clients/*, /reclamations/*"| CLI["Client.API\n:5002"]
    GW -->|"/articles/*, /client-articles/*"| ART["Article.API\n:5003"]
    GW -->|"/interventions/*"| INT["Intervention.API\n:5004"]

    AUTH --> DB1[("SQL Server\nSAV_Auth")]
    CLI --> DB2[("SQL Server\nSAV_Client")]
    ART --> DB3[("SQL Server\nSAV_Article")]
    INT --> DB4[("SQL Server\nSAV_Intervention")]
```

### Services Overview

| Service | Responsibility | Port (Local) | Database |
| :--- | :--- | :---: | :--- |
| **SAV.Gateway.Api** | Ocelot reverse proxy, JWT validation & unified routing | `5050` | — |
| **Auth.API** | User registration/login, BCrypt hashing, JWT issuance | `5001` | `SAV_Auth` |
| **Client.API** | Customer profiles & after-sales claims (*Réclamations*) | `5002` | `SAV_Client` |
| **Article.API** | Product catalog & customer warranty/article ownership | `5003` | `SAV_Article` |
| **Intervention.API** | Technician interventions & spare parts tracking | `5004` | `SAV_Intervention` |
| **sav-frontend** | React 19 SPA with analytics, PDF & Excel exports | `5173` / `3000` | — |

---

## Key Features

- **Microservices & API Gateway:** 4 decoupled ASP.NET Core 8 Web APIs exposed through a single Ocelot API Gateway with centralized JWT Bearer authentication and Swagger/OpenAPI documentation per service.
- **Database-per-Service:** Dedicated Entity Framework Core 8 `DbContext` and automatic migrations (`Database.Migrate()`) for each domain service.
- **Modern React + TypeScript Frontend:** Built with React 19, TypeScript, Material UI v7, Tailwind CSS, TanStack React Query, React Hook Form + Zod validation, Recharts analytics dashboards, and PDF (`jsPDF`) / Excel (`xlsx`) reporting exports.
- **Containerized Deployment:** Multi-stage Dockerfiles for every microservice, the Ocelot gateway, and the Nginx-served React frontend, orchestrated via `docker-compose.yml`.

---

## Quickstart

### Option 1 — Docker Compose (Recommended)
```bash
git clone https://github.com/hamzabenmarwen/app_service_apres_vente.git
cd app_service_apres_vente

cp .env.example .env
docker compose up --build
```
- **Frontend UI:** `http://localhost:3000`
- **API Gateway:** `http://localhost:5050`

### Option 2 — Local Development
1. **Backend (.NET 8 + SQL Server):**
   ```bash
   cd SAV.Microservices
   dotnet restore SAV.Microservices.sln
   dotnet build SAV.Microservices.sln
   ```
   Run each API (`Auth.API`, `Client.API`, `Article.API`, `Intervention.API`, and `SAV.Gateway.Api`) via Visual Studio multi-startup or `dotnet run` inside each project folder.

2. **Frontend (React + Vite):**
   ```bash
   cd sav-frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

---

## Repository Structure

```text
├── .github/workflows/ci.yml      # Automated .NET 8 & React/Vite CI build
├── docker-compose.yml            # Full stack: SQL Server + 4 APIs + Ocelot + Frontend
├── SAV.Microservices/
│   ├── SAV.Microservices.sln
│   ├── SAV.Gateway.Api/          # Ocelot API Gateway (ocelot.json & ocelot.Docker.json)
│   ├── Auth.API/                 # Authentication & JWT service
│   ├── Client.API/               # Clients & Reclamations service
│   ├── Article.API/              # Articles & ClientArticles service
│   └── Intervention.API/         # Interventions & Parts service
└── sav-frontend/                 # React 19 + TypeScript + Vite SPA
```
