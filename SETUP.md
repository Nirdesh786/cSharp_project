# MediCase Setup & Deployment Guide

## 1. Local Development Setup (Windows PowerShell)

```powershell
# Verify .NET SDK 10 is available
dotnet --version

# Restore NuGet dependencies
dotnet restore

# Build Solution
dotnet build MediCase.Web/MediCase.Web.csproj

# Run Unit and Integration Tests
$env:VSTEST_CONNECTION_TIMEOUT=300
dotnet test MediCase.Tests/MediCase.Tests.csproj

# Launch Application
dotnet run --project MediCase.Web/MediCase.Web.csproj
```

Open your browser at `https://localhost:5001` or `http://localhost:5000`.

## 2. Database Providers
MediCase supports SQLite (default zero-install), Microsoft SQL Server, and PostgreSQL.

To configure SQL Server or PostgreSQL, update `appsettings.json`:
```json
{
  "DatabaseProvider": "SqlServer", // Options: "Sqlite", "SqlServer", "PostgreSql"
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=MediCaseDb;Trusted_Connection=True;MultipleActiveResultSets=true"
  }
}
```

## 3. Seeded Accounts
Upon first boot, the system automatically checks database tables and seeds demo medical data for All India Institute of Ayurveda (AIIA), including:
- Department of Kayachikitsa & Panchakarma
- Doctor Profile for Dr. Ananya Iyer, MD (Ayurveda)
- Complete patient history and Ayurvedic assessment for demo patient Rohit Patel
- Initial stock for classical Ayurvedic formulations (Yogaraja Guggulu, Mahanarayana Taila, etc.)
- OPD queue token and consultation records
