# MediCase — AI-Powered Digital Patient History & Clinical Management Platform
## SIH 2026 — Problem Statement SIH26047
**Organization:** Ministry of AYUSH  
**Department:** All India Institute of Ayurveda (AIIA)  
**Problem:** Patient Case-Taking Software  
**Domain:** HealthTech / MedTech / AI  

---

## 🌟 Executive Overview
**MediCase** is an intelligent, digital patient history management and clinical management platform designed to eliminate the severe manual burden of patient history-taking in Indian hospitals and Ayurvedic healthcare institutes.

Built with a production-grade **ASP.NET Core 10** architecture, MediCase integrates guided multilingual intake, speech conversations, Tesseract OCR medical report processing, AYUSH Ashtavidha & Dashavidha assessment, automated safety triage red flags, and ABDM FHIR R4 interoperability.

---

## 🏗️ System Architecture & Stack

- **Backend:** ASP.NET Core 10 MVC & Web API, C# 13, Entity Framework Core 10.
- **Database:** Relational schema supporting SQLite (default local zero-setup), Microsoft SQL Server, and PostgreSQL.
- **Authentication & Security:** ASP.NET Core Identity, PBKDF2 password hashing, anti-CSRF tokens, role-based authorization across 7 discrete clinical roles.
- **AI & Clinical Engine:**
  - Rule-based clinical interview engine & NLP summarization with bilingual (English/Hindi) clinical summary draft generation.
  - Multi-condition emergency and red-flag safety detection (chest pain, severe hypoxemia < 90% SpO2, hypertensive crisis > 190 mmHg, acute respiratory distress, stroke warning signs).
  - Web Speech API and Speech Synthesis integration for hands-free multilingual patient interview.
  - OCR document extraction for laboratory reports and prescriptions.
  - ABDM FHIR R4 JSON bundle export for health information exchange.
- **Frontend:** Responsive Razor Views, HTML5, Bootstrap 5, Bootstrap Icons, Chart.js.

---

## 👥 User Roles & Access Matrix

1. **Super Administrator:** Hospital management, system audit trail, security events.
2. **Hospital Administrator:** Hospital departments, doctor roster, OPD configurations.
3. **Doctor (AYUSH & Allopathy):** Review patient case timelines, approve/edit AI clinical summaries, conduct Trividha/Ashtavidha Pariksha, finalize consultations, generate digital prescriptions.
4. **Nurse:** Patient intake triage, biometric vital signs recording (BP, SpO2, Pulse, Temp, BMI, Blood Glucose).
5. **Receptionist:** OPD queue token generation, walk-in patient check-in, priority queue routing (Emergency, Senior Citizen, Normal).
6. **Pharmacist:** Prescribed medicine verification, classical Ayurvedic formulation dispensing, stock reorder tracking.
7. **Patient:** Self-registration, guided SOCRATES history taking, voice interview, document upload, QR code identification.

---

## ⚡ Quick Demo Accounts

| Role | Email | Password |
|---|---|---|
| **Super Admin** | `superadmin@medicase.gov.in` | `Admin@123456` |
| **Doctor (AYUSH)** | `doctor.ananya@medicase.gov.in` | `Doctor@123456` |
| **Staff Nurse** | `nurse.sunita@medicase.gov.in` | `Nurse@123456` |
| **OPD Receptionist** | `reception.ramesh@medicase.gov.in` | `Recep@123456` |
| **Pharmacist** | `pharmacy.priya@medicase.gov.in` | `Pharm@123456` |
| **Patient (Demo)** | `patient.rohit@example.com` | `Patient@123456` |

---

## 🚀 Running the Application Locally

### Prerequisites
- .NET 10 SDK (`dotnet --version`)
- Modern web browser (Edge, Chrome) with microphone permissions enabled for speech recognition.

### Build and Run
```powershell
# Restore and Build
dotnet build

# Run unit tests
dotnet test MediCase.Tests/MediCase.Tests.csproj

# Run Web Application
dotnet run --project MediCase.Web/MediCase.Web.csproj
```
Navigate to `https://localhost:5001` or `http://localhost:5000`.

---

## 📜 Key Endpoints & Modules
- `/` — Interactive landing page with feature showcase.
- `/Account/Login` — Role-based portal authentication.
- `/Account/Register` — Patient self-registration with ABHA consent.
- `/Doctor` — Doctor OPD dashboard with live queue and patient search.
- `/Doctor/Consultation?patientId=1` — Patient case timeline, AI summary review & approval, prescription formulation, and FHIR export.
- `/Doctor/PrescriptionPreview?prescriptionId=1` — Printable PDF-formatted prescription with Ayurvedic Pathya/Apathya guidelines.
- `/Patient` — Patient portal with QR code and records.
- `/Patient/IntakeForm` — Guided clinical history questionnaire (SOCRATES pain assessment).
- `/Patient/VoiceInterview` — Conversational multilingual voice intake assistant.
- `/Patient/UploadDocuments` — Medical document upload and OCR entity extraction.
- `/Ayush/Assessment?patientId=1` — Dedicated Ayurvedic Trividha, Ashtavidha & Dashavidha Pariksha forms.
- `/Receptionist` — Real-time OPD token generation and priority queue management.
- `/Nurse` — Biometric vital signs capture and early hypoxemia screening.
- `/Pharmacist` — Inventory and prescription dispensing module.
- `/Admin` — Hospital governance and security audit logs.
