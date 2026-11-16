# MediCase — Production Architecture (React Frontend + C# ASP.NET Core Backend)
## SIH 2026 — Problem Statement SIH26047
**Organization:** Ministry of AYUSH  
**Department:** All India Institute of Ayurveda (AIIA)  
**Domain:** HealthTech / MedTech / AI Case-Taking  

---

## 📁 Clean Structure

```
E:\MediCase\
│
├── 📁 frontend/                       # Modern React (Vite) User Interface
│   ├── 📁 src/
│   │   ├── App.jsx                   # Role Dashboards, Voice Intake, AYUSH Pariksha, Queue & Pharmacy
│   │   ├── index.css                 # Clean medical styles & emergency pulse badges
│   │   └── main.jsx                  # Application entry point
│   ├── package.json                  # Dependencies: React 19, Axios, Lucide Icons, Bootstrap 5
│   ├── vite.config.js                # Dev server configured with proxy to backend API (:5000)
│   └── index.html
│
├── 📁 backend/                        # C# ASP.NET Core 10 Web API & EF Core
│   ├── 📁 Controllers/
│   │   └── ApiController.cs          # REST endpoints for React frontend (/api/api/...)
│   ├── 📁 Models/
│   │   ├── 📁 Entities/              # Core, Clinical, Pariksha, Pharmacy, and OPD entities
│   │   └── 📁 Enums/                 # Roles, queue priorities, gender, and status enums
│   ├── 📁 Services/                  # Emergency detection, NLP Summarizer, QR Code, FHIR R4
│   ├── 📁 Data/                      # ApplicationDbContext & DbInitializer (automatic seeder)
│   ├── backend.csproj                # C# .NET 10 project file
│   └── Program.cs                    # CORS, Identity, and API pipeline configuration
│
├── 📁 database/                       # Database initialization scripts
│   ├── 📁 scripts/
│   │   ├── 01_init_sqlserver.sql     # SQL Server DDL
│   │   └── 02_init_postgresql.sql    # PostgreSQL DDL
│   └── README.md
│
├── 📄 .env                           # Active environment settings
├── 📄 .env.example                   # Environment configuration template
├── 📄 .gitignore                     # Git ignore rules
├── 📄 Dockerfile                     # Multi-stage production container build
├── 📄 docker-compose.yml             # Orchestration for Frontend, Backend, and PostgreSQL
└── 📄 README.md
```

---

## 🚀 How to Run the Application

### 1. Start the C# ASP.NET Core Backend
Open a terminal in the `backend` folder:
```powershell
cd E:\MediCase\backend
dotnet run --urls "http://127.0.0.1:5000"
```
The backend initializes the SQLite/PostgreSQL/SQL Server database, auto-seeds the All India Institute of Ayurveda (AIIA) sample clinical records, and listens on port `5000`.

### 2. Start the React Frontend
Open a second terminal in the `frontend` folder:
```powershell
cd E:\MediCase\frontend
pnpm dev
```
Open your browser at **`http://localhost:5173`**.

---

## ✨ Features Available in the React UI

1. **Hospital Overview & Analytics:** Live statistics of registered patients, completed consultations, and active departments.
2. **Doctor OPD Consultation Queue:** Prioritized patient intake tokens with emergency badges and clinical history previews.
3. **Voice & Multilingual Case Intake:** Voice input via Web Speech API with text-to-speech instructions, symptoms classification, and allergy warnings.
4. **Clinical Records & AYUSH Assessment:** Real-time Ashtavidha (*Nadi*, *Jihva*, *Mutra*, *Mala*) and Dashavidha (*Prakriti*, *Agni*, *Chikitsa Sutra*) display.
5. **ABDM FHIR R4 JSON Export:** One-click generation of HL7 FHIR R4 document bundles for interoperability.
6. **Pharmacy & Medicine Stock:** Real-time Ayurvedic medicine inventory tracking with reorder thresholds.
