# Database Architecture & Storage Configuration

MediCase supports 3 database providers via standard Entity Framework Core:

1. **SQLite (Default Local Development & Kiosks)**
   - Zero setup required.
   - File stored at: `MediCase.Web/app.db`.
   - Auto-migrated and seeded on first application launch.

2. **Microsoft SQL Server (Enterprise / On-Premise Hospital Deployment)**
   - Connection String: `Server=localhost;Database=MediCaseDb;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True;`
   - Provider key in `.env` / `appsettings.json`: `DatabaseProvider=SqlServer`.
   - Initialization DDL script: `database/scripts/01_init_sqlserver.sql`.

3. **PostgreSQL (Cloud / Docker Deployment)**
   - Connection String: `Host=postgres;Port=5432;Database=medicasedb;Username=medicase_user;Password=medicase_secret;`
   - Provider key in `.env` / `appsettings.json`: `DatabaseProvider=PostgreSql`.
   - Initialization DDL script: `database/scripts/02_init_postgresql.sql`.

## Automatic Seeding
Regardless of provider, the application runs `DbInitializer.SeedAsync(...)` on startup to ensure:
- 7 Identity Roles are created.
- All India Institute of Ayurveda (AIIA) hospital entity is populated.
- Clinical departments (Kayachikitsa, Panchakarma, Shalya Tantra, Emergency) are configured.
- Demo Doctor, Nurse, Pharmacist, Receptionist, Admin, and Patient accounts are initialized with complete clinical cases.
