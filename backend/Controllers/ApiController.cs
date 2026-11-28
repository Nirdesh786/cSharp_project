using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MediCase.Web.Data;
using MediCase.Web.Models.Entities;
using MediCase.Web.Models.Enums;
using MediCase.Web.Services.Interfaces;

namespace MediCase.Web.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ApiController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly SignInManager<ApplicationUser> _signInManager;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IEmergencyDetectionService _emergencyService;
    private readonly IClinicalSummaryService _summaryService;
    private readonly IFhirExportService _fhirService;
    private readonly IOcrExtractionService _ocrService;
    private readonly IQrCodeService _qrCodeService;
    private readonly IVitalsCalculationService _vitalsCalcService;
    private readonly IPdfGeneratorService _pdfService;

    public ApiController(
        ApplicationDbContext context,
        SignInManager<ApplicationUser> signInManager,
        UserManager<ApplicationUser> userManager,
        IEmergencyDetectionService emergencyService,
        IClinicalSummaryService summaryService,
        IFhirExportService fhirService,
        IOcrExtractionService ocrService,
        IQrCodeService qrCodeService,
        IVitalsCalculationService vitalsCalcService,
        IPdfGeneratorService pdfService)
    {
        _context = context;
        _signInManager = signInManager;
        _userManager = userManager;
        _emergencyService = emergencyService;
        _summaryService = summaryService;
        _fhirService = fhirService;
        _ocrService = ocrService;
        _qrCodeService = qrCodeService;
        _vitalsCalcService = vitalsCalcService;
        _pdfService = pdfService;
    }

    [HttpGet("overview")]
    public async Task<IActionResult> GetOverview()
    {
        var totalPatients = await _context.PatientProfiles.CountAsync();
        var totalConsultations = await _context.Consultations.CountAsync();
        var totalPrescriptions = await _context.Prescriptions.CountAsync();
        var emergencyAlerts = await _context.EmergencyAlerts.CountAsync(e => !e.IsAcknowledged);
        var queue = await _context.OpdTokens.CountAsync(t => !t.IsServed);

        var hospital = await _context.Hospitals.Include(h => h.Departments).FirstOrDefaultAsync();

        return Ok(new
        {
            totalPatients,
            totalConsultations,
            totalPrescriptions,
            emergencyAlerts,
            queue,
            hospital = new
            {
                hospital?.Name,
                hospital?.RegistrationNumber,
                hospital?.Address,
                hospital?.City,
                departments = hospital?.Departments.Select(d => new { d.Id, d.Name, d.IsAyushWing })
            }
        });
    }

    [HttpGet("doctor/queue")]
    public async Task<IActionResult> GetDoctorQueue()
    {
        var tokens = await _context.OpdTokens
            .Include(t => t.Appointment)
                .ThenInclude(a => a.PatientProfile)
            .OrderBy(t => t.Priority == QueuePriority.Emergency ? 0 : 1)
            .ThenBy(t => t.QueuePosition)
            .Select(t => new
            {
                t.Id,
                t.TokenNumber,
                Priority = t.Priority.ToString(),
                t.QueuePosition,
                t.IsServed,
                t.GeneratedAt,
                Patient = new
                {
                    t.Appointment.PatientProfile.Id,
                    t.Appointment.PatientProfile.FullName,
                    t.Appointment.PatientProfile.PatientRegistrationNumber,
                    Gender = t.Appointment.PatientProfile.Gender.ToString(),
                    Age = DateTime.Today.Year - t.Appointment.PatientProfile.DateOfBirth.Year,
                    t.Appointment.PatientProfile.PhoneNumber,
                    t.Appointment.PatientProfile.AbhaAddress
                },
                Reason = t.Appointment.ReasonForVisit
            })
            .ToListAsync();

        return Ok(tokens);
    }

    [HttpGet("patient/{patientId}/summary")]
    public async Task<IActionResult> GetPatientSummary(int patientId)
    {
        var patient = await _context.PatientProfiles
            .Include(p => p.MedicalHistories)
                .ThenInclude(m => m.ClinicalSummaries)
            .Include(p => p.AyushAssessments)
            .Include(p => p.Consultations)
                .ThenInclude(c => c.Prescription)
                    .ThenInclude(pr => pr!.Items)
            .FirstOrDefaultAsync(p => p.Id == patientId);

        if (patient == null) return NotFound(new { message = "Patient not found" });

        var vitals = await _context.VitalSigns
            .Where(v => v.PatientProfileId == patientId)
            .OrderByDescending(v => v.RecordedAt)
            .FirstOrDefaultAsync();

        var history = patient.MedicalHistories.OrderByDescending(h => h.RecordedAt).FirstOrDefault();
        var summary = history?.ClinicalSummaries.OrderByDescending(s => s.GeneratedAt).FirstOrDefault();
        var ayush = patient.AyushAssessments.OrderByDescending(a => a.AssessmentDate).FirstOrDefault();

        return Ok(new
        {
            patient = new
            {
                patient.Id,
                patient.FullName,
                patient.PatientRegistrationNumber,
                Gender = patient.Gender.ToString(),
                BloodGroup = patient.BloodGroup.ToString(),
                patient.PhoneNumber,
                patient.Email,
                patient.Address,
                patient.AbhaAddress,
                patient.QrCodeBase64
            },
            vitals = vitals == null ? null : new
            {
                vitals.BloodPressureSystolic,
                vitals.BloodPressureDiastolic,
                vitals.PulseRateBpm,
                vitals.SpO2Percentage,
                vitals.TemperatureFahrenheit,
                vitals.Bmi,
                vitals.BloodGlucoseMgDl
            },
            history = history == null ? null : new
            {
                history.Id,
                history.ChiefComplaint,
                history.ComplaintDuration,
                history.ComplaintSeverity,
                history.AssociatedSymptoms,
                history.HpiOnset,
                history.HpiProgression,
                history.HpiCharacter,
                history.HpiAggravatingFactors,
                history.HpiRelievingFactors,
                history.HasDrugAllergies,
                history.DrugAllergiesDetails,
                history.CurrentMedications,
                history.FamilyHereditaryDiseases,
                history.DietType,
                history.IsEmergencyFlagged
            },
            summary = summary == null ? null : new
            {
                summary.Id,
                Status = summary.Status.ToString(),
                summary.ExecutiveSummary,
                summary.HpiNarrative,
                summary.PastHistoryRecap,
                summary.MedicationsAndAllergies,
                summary.AyushObservationsSummary,
                summary.MissingInformationFlags,
                summary.RedFlagsUrgentAttention,
                summary.SummaryHindi
            },
            ayush = ayush == null ? null : new
            {
                ayush.Id,
                ayush.DarshanaNotes,
                ayush.SparshanaNotes,
                ayush.PrashnaNotes,
                ayush.NadiPariksha,
                ayush.JihvaPariksha,
                ayush.MutraPariksha,
                ayush.MalaPariksha,
                ayush.Prakriti,
                ayush.Vikriti,
                ayush.Agni,
                ayush.Koshtha,
                ayush.ChikitsaSutra
            }
        });
    }

    [HttpPost("patient/intake")]
    public async Task<IActionResult> SubmitIntake([FromBody] MedicalHistory model)
    {
        var eval = _emergencyService.EvaluateSymptoms(
            model.ChiefComplaint,
            $"{model.HpiOnset} {model.HpiProgression} {model.HpiCharacter}",
            null,
            null,
            null
        );

        if (eval.IsEmergency)
        {
            model.IsEmergencyFlagged = true;
            model.EmergencyTriggerReason = eval.TriggerSymptom;

            var patient = await _context.PatientProfiles.FindAsync(model.PatientProfileId);
            if (patient != null)
            {
                _context.EmergencyAlerts.Add(new EmergencyAlert
                {
                    PatientProfileId = patient.Id,
                    HospitalId = patient.HospitalId,
                    TriggerSymptom = eval.TriggerSymptom ?? "Emergency Red-Flag",
                    ClinicalExplanation = eval.Explanation ?? "Automated safety triage alert.",
                    TriggeredAt = DateTime.UtcNow
                });
            }
        }

        model.RecordedAt = DateTime.UtcNow;
        _context.MedicalHistories.Add(model);
        await _context.SaveChangesAsync();

        var summary = await _summaryService.GenerateSummaryAsync(model, null, null);
        _context.ClinicalSummaries.Add(summary);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            success = true,
            historyId = model.Id,
            isEmergency = model.IsEmergencyFlagged,
            trigger = model.EmergencyTriggerReason,
            summary = summary.ExecutiveSummary
        });
    }

    [HttpGet("pharmacy/inventory")]
    public async Task<IActionResult> GetPharmacyInventory()
    {
        var medicines = await _context.PharmacyMedicines
            .OrderBy(m => m.CurrentStockQuantity)
            .Select(m => new
            {
                m.Id,
                m.Name,
                m.GenericOrBotanicalName,
                m.Category,
                m.DosageForm,
                m.CurrentStockQuantity,
                m.ReorderLevel,
                m.IsLowStock,
                m.UnitPrice
            })
            .ToListAsync();

        return Ok(medicines);
    }

    [HttpGet("patient/{patientId}/fhir")]
    public async Task<IActionResult> GetFhirBundle(int patientId)
    {
        var patient = await _context.PatientProfiles
            .Include(p => p.MedicalHistories)
            .Include(p => p.AyushAssessments)
            .FirstOrDefaultAsync(p => p.Id == patientId);

        if (patient == null) return NotFound();

        var history = patient.MedicalHistories.OrderByDescending(h => h.RecordedAt).FirstOrDefault();
        var ayush = patient.AyushAssessments.OrderByDescending(a => a.AssessmentDate).FirstOrDefault();
        var consultation = await _context.Consultations
            .Include(c => c.Prescription)
                .ThenInclude(p => p!.Items)
            .Where(c => c.PatientProfileId == patientId)
            .OrderByDescending(c => c.ConsultationDate)
            .FirstOrDefaultAsync();

        var fhirJson = _fhirService.ExportPatientBundleAsFhirJson(patient, history, ayush, consultation, consultation?.Prescription);

        return Content(fhirJson, "application/json");
    }

    [HttpPost("vitals/compute-bmi")]
    public IActionResult ComputeBmi([FromBody] BmiRequest req)
    {
        var result = _vitalsCalcService.CalculateBmi(req.HeightCm, req.WeightKg);
        return Ok(new
        {
            bmi = result.Bmi,
            category = result.Category,
            colorClass = result.ColorClass
        });
    }

    [HttpPost("vitals")]
    public async Task<IActionResult> RecordVitals([FromBody] VitalSigns model)
    {
        if (model.HeightCm.HasValue && model.WeightKg.HasValue)
        {
            var res = _vitalsCalcService.CalculateBmi(model.HeightCm.Value, model.WeightKg.Value);
            model.Bmi = res.Bmi;
        }

        model.RecordedAt = DateTime.UtcNow;
        _context.VitalSigns.Add(model);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            success = true,
            id = model.Id,
            bmi = model.Bmi,
            recordedAt = model.RecordedAt
        });
    }

    [HttpGet("patient/{patientId}/vitals/history")]
    public async Task<IActionResult> GetVitalsHistory(int patientId)
    {
        var list = await _context.VitalSigns
            .Where(v => v.PatientProfileId == patientId)
            .OrderByDescending(v => v.RecordedAt)
            .Select(v => new
            {
                v.Id,
                v.RecordedAt,
                v.RecordedBy,
                v.BloodPressureSystolic,
                v.BloodPressureDiastolic,
                v.PulseRateBpm,
                v.TemperatureFahrenheit,
                v.RespiratoryRateBpm,
                v.SpO2Percentage,
                v.BloodGlucoseMgDl,
                v.HeightCm,
                v.WeightKg,
                v.Bmi
            })
            .ToListAsync();

        return Ok(list);
    }

    [HttpGet("patient/{patientId}/timeline")]
    public async Task<IActionResult> GetPatientTimeline(int patientId)
    {
        var patient = await _context.PatientProfiles
            .Include(p => p.MedicalHistories)
            .Include(p => p.AyushAssessments)
            .FirstOrDefaultAsync(p => p.Id == patientId);

        if (patient == null) return NotFound(new { message = "Patient not found" });

        var consultations = await _context.Consultations
            .Include(c => c.DoctorProfile).ThenInclude(d => d.User)
            .Include(c => c.DoctorProfile).ThenInclude(d => d.Department)
            .Include(c => c.Prescription).ThenInclude(p => p!.Items)
            .Where(c => c.PatientProfileId == patientId)
            .OrderByDescending(c => c.ConsultationDate)
            .ToListAsync();

        var vitals = await _context.VitalSigns
            .Where(v => v.PatientProfileId == patientId)
            .OrderByDescending(v => v.RecordedAt)
            .ToListAsync();

        var timelineEvents = new List<object>();

        foreach (var c in consultations)
        {
            timelineEvents.Add(new
            {
                type = "Consultation",
                date = c.ConsultationDate,
                title = $"Clinical Consultation - {c.DoctorProfile?.Department?.Name ?? "OPD"}",
                doctor = c.DoctorProfile?.User?.FullName ?? "Attending Physician",
                diagnosis = c.AssessmentNotes,
                notes = c.ObjectiveNotes,
                prescriptionNumber = c.Prescription?.PrescriptionNumber,
                medicationsCount = c.Prescription?.Items?.Count ?? 0,
                prescriptionItems = c.Prescription?.Items?.Select(i => new { i.MedicineName, i.Strength, i.Frequency, i.Duration })
            });
        }

        foreach (var h in patient.MedicalHistories)
        {
            timelineEvents.Add(new
            {
                type = "CaseIntake",
                date = h.RecordedAt,
                title = "Patient Case History Intake",
                chiefComplaint = h.ChiefComplaint,
                duration = h.ComplaintDuration,
                severity = h.ComplaintSeverity,
                allergies = h.DrugAllergiesDetails,
                emergencyFlagged = h.IsEmergencyFlagged
            });
        }

        foreach (var v in vitals)
        {
            timelineEvents.Add(new
            {
                type = "VitalsRecording",
                date = v.RecordedAt,
                title = "Vital Signs Recorded",
                bp = $"{v.BloodPressureSystolic}/{v.BloodPressureDiastolic} mmHg",
                pulse = $"{v.PulseRateBpm} bpm",
                temp = $"{v.TemperatureFahrenheit} °F",
                spo2 = $"{v.SpO2Percentage}%",
                bmi = v.Bmi,
                glucose = v.BloodGlucoseMgDl != null ? $"{v.BloodGlucoseMgDl} mg/dL" : null
            });
        }

        var sorted = timelineEvents.OrderByDescending(e => ((dynamic)e).date).ToList();
        return Ok(sorted);
    }

    [HttpPost("clinical/encounter")]
    public async Task<IActionResult> SaveClinicalEncounter([FromBody] ClinicalEncounterRequest req)
    {
        var patient = await _context.PatientProfiles.FindAsync(req.PatientProfileId);
        if (patient == null) return NotFound(new { message = "Patient not found" });

        var doctor = await _context.DoctorProfiles.FirstOrDefaultAsync(d => d.Id == req.DoctorProfileId)
            ?? await _context.DoctorProfiles.FirstOrDefaultAsync();

        if (doctor == null) return BadRequest(new { message = "Doctor profile missing." });

        // 1. Save or update Medical History / Symptoms
        var history = new MedicalHistory
        {
            PatientProfileId = patient.Id,
            RecordedAt = DateTime.UtcNow,
            ChiefComplaint = req.ChiefComplaint ?? string.Empty,
            ComplaintDuration = req.Duration ?? string.Empty,
            ComplaintSeverity = req.Severity ?? "Moderate (5/10)",
            ComplaintLocation = req.Location ?? string.Empty,
            AssociatedSymptoms = req.AssociatedSymptoms,
            HpiOnset = req.Onset,
            HpiProgression = req.Progression,
            HpiAggravatingFactors = req.AggravatingFactors,
            HpiRelievingFactors = req.RelievingFactors,
            HasDiabetes = req.HasDiabetes,
            HasHypertension = req.HasHypertension,
            HasAsthma = req.HasAsthma,
            HasHeartDisease = req.HasHeartDisease,
            SurgicalHistoryNotes = req.SurgicalHistory,
            FamilyHereditaryDiseases = req.FamilyHistory,
            DietType = req.DietType,
            SleepPattern = req.SleepPattern,
            HasDrugAllergies = !string.IsNullOrWhiteSpace(req.DrugAllergies),
            DrugAllergiesDetails = req.DrugAllergies,
            FoodAllergiesDetails = req.FoodAllergies,
            OtherAllergiesDetails = req.EnvironmentalAllergies,
            InputMethod = "ClinicalConsultationEHR"
        };
        _context.MedicalHistories.Add(history);
        await _context.SaveChangesAsync();

        // 2. Save Vitals
        VitalSigns? vitals = null;
        if (req.Vitals != null)
        {
            vitals = new VitalSigns
            {
                PatientProfileId = patient.Id,
                RecordedAt = DateTime.UtcNow,
                RecordedBy = doctor.User?.FullName ?? "Doctor",
                BloodPressureSystolic = req.Vitals.SystolicBp,
                BloodPressureDiastolic = req.Vitals.DiastolicBp,
                PulseRateBpm = req.Vitals.PulseRate,
                TemperatureFahrenheit = req.Vitals.Temperature,
                RespiratoryRateBpm = req.Vitals.RespiratoryRate,
                SpO2Percentage = req.Vitals.SpO2,
                BloodGlucoseMgDl = req.Vitals.BloodGlucose,
                HeightCm = req.Vitals.HeightCm,
                WeightKg = req.Vitals.WeightKg
            };

            if (req.Vitals.HeightCm.HasValue && req.Vitals.WeightKg.HasValue)
            {
                vitals.Bmi = _vitalsCalcService.CalculateBmi(req.Vitals.HeightCm.Value, req.Vitals.WeightKg.Value).Bmi;
            }

            _context.VitalSigns.Add(vitals);
            await _context.SaveChangesAsync();
        }

        // 3. Save Consultation
        var consultation = new Consultation
        {
            PatientProfileId = patient.Id,
            DoctorProfileId = doctor.Id,
            ConsultationDate = DateTime.UtcNow,
            SubjectiveNotes = req.ChiefComplaint ?? string.Empty,
            ObjectiveNotes = req.ClinicalObservations ?? string.Empty,
            AssessmentNotes = req.ProvisionalDiagnosis ?? string.Empty,
            PlanNotes = req.DifferentialDiagnosis ?? string.Empty,
            IsFinalized = true,
            FinalizedAt = DateTime.UtcNow
        };
        _context.Consultations.Add(consultation);
        await _context.SaveChangesAsync();

        // 4. Save Prescription if medications provided
        Prescription? prescription = null;
        if (req.Medications != null && req.Medications.Count > 0)
        {
            prescription = new Prescription
            {
                ConsultationId = consultation.Id,
                PrescriptionNumber = $"RX-{DateTime.UtcNow:yyyy}-{Random.Shared.Next(1000, 9999)}",
                IssuedAt = DateTime.UtcNow,
                Diagnosis = req.ProvisionalDiagnosis ?? "Clinical Findings",
                AdviceAndLifestyle = req.LifestyleAdvice ?? string.Empty,
                AyushPathyaApathya = req.DietaryAdvice ?? string.Empty,
                NextFollowUpDate = req.FollowUpDate
            };
            _context.Prescriptions.Add(prescription);
            await _context.SaveChangesAsync();

            foreach (var m in req.Medications)
            {
                _context.PrescriptionItems.Add(new PrescriptionItem
                {
                    PrescriptionId = prescription.Id,
                    MedicineName = m.Name,
                    Strength = m.Strength ?? "Standard",
                    DosageForm = m.Form ?? "Tablet",
                    Frequency = m.Frequency ?? "1-0-1",
                    Duration = m.Duration ?? "7 days",
                    Instructions = m.Instructions ?? "After meals with warm water",
                    IsAyurvedicMedicine = m.IsAyurvedic
                });
            }
            await _context.SaveChangesAsync();
        }

        return Ok(new
        {
            success = true,
            consultationId = consultation.Id,
            prescriptionId = prescription?.Id,
            prescriptionNumber = prescription?.PrescriptionNumber,
            message = "Clinical encounter & case sheet recorded successfully"
        });
    }

    [HttpGet("doctor/all-patients")]
    public async Task<IActionResult> GetAllPatients()
    {
        var list = await _context.PatientProfiles
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new
            {
                p.Id,
                p.PatientRegistrationNumber,
                p.FullName,
                Gender = p.Gender.ToString(),
                Age = DateTime.Today.Year - p.DateOfBirth.Year,
                p.PhoneNumber,
                p.Email,
                BloodGroup = p.BloodGroup.ToString(),
                p.AbhaAddress,
                p.EmergencyContactName,
                p.EmergencyContactPhone,
                p.CreatedAt
            })
            .ToListAsync();

        return Ok(list);
    }

    [HttpPost("doctor/register-patient")]
    public async Task<IActionResult> DoctorRegisterPatient([FromBody] DoctorPatientRegisterRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.FullName))
            return BadRequest(new { message = "Patient full name is required." });

        var hospital = await _context.Hospitals.FirstOrDefaultAsync();
        int hospitalId = hospital?.Id ?? 1;

        var mrn = $"MC-{DateTime.UtcNow:yyyy}-{Random.Shared.Next(1000, 9999)}";
        var patient = new PatientProfile
        {
            HospitalId = hospitalId,
            PatientRegistrationNumber = mrn,
            FullName = req.FullName.Trim(),
            DateOfBirth = DateTime.TryParse(req.DateOfBirth, out var dob) ? dob : DateTime.UtcNow.AddYears(-30),
            Gender = Enum.TryParse<GenderType>(req.Gender, true, out var g) ? g : GenderType.Male,
            BloodGroup = Enum.TryParse<BloodGroupType>(req.BloodGroup, true, out var bg) ? bg : BloodGroupType.Unknown,
            PhoneNumber = req.Phone ?? "+91-9800000000",
            Email = req.Email ?? $"{mrn.ToLower()}@patient.medicase.in",
            Address = $"{req.Address}, {req.City}".Trim(',', ' '),
            EmergencyContactName = req.EmergencyContactName ?? "Family Member",
            EmergencyContactPhone = req.EmergencyContactPhone ?? req.Phone ?? string.Empty,
            AbhaAddress = req.AbhaAddress,
            PreferredLanguage = req.PreferredLanguage ?? "English",
            CreatedAt = DateTime.UtcNow
        };

        _context.PatientProfiles.Add(patient);
        await _context.SaveChangesAsync();

        var doctor = await _context.DoctorProfiles.FirstOrDefaultAsync();
        int doctorId = doctor?.Id ?? 1;

        // Automatically create initial OPD token so they appear immediately in doctor queue
        var appointment = new Appointment
        {
            PatientProfileId = patient.Id,
            DoctorProfileId = doctorId,
            HospitalId = hospitalId,
            AppointmentDateTime = DateTime.UtcNow,
            ReasonForVisit = req.InitialComplaint ?? "Direct Doctor Intake / Registration",
            Status = AppointmentStatus.Scheduled
        };
        _context.Appointments.Add(appointment);
        await _context.SaveChangesAsync();

        var tokenNumber = $"T-{Random.Shared.Next(100, 999)}";
        var token = new OpdToken
        {
            AppointmentId = appointment.Id,
            HospitalId = hospitalId,
            TokenNumber = tokenNumber,
            Priority = req.IsEmergency ? QueuePriority.Emergency : QueuePriority.Normal,
            QueuePosition = await _context.OpdTokens.CountAsync(t => !t.IsServed) + 1,
            GeneratedAt = DateTime.UtcNow
        };
        _context.OpdTokens.Add(token);

        // Initial medical history if provided
        if (!string.IsNullOrWhiteSpace(req.InitialComplaint) || !string.IsNullOrWhiteSpace(req.DrugAllergies))
        {
            var history = new MedicalHistory
            {
                PatientProfileId = patient.Id,
                ChiefComplaint = req.InitialComplaint ?? "Walk-in registration",
                ComplaintDuration = "Initial Assessment",
                DrugAllergiesDetails = req.DrugAllergies,
                HasDrugAllergies = !string.IsNullOrWhiteSpace(req.DrugAllergies),
                InputMethod = "DoctorPortalDirectRegister",
                RecordedAt = DateTime.UtcNow
            };
            _context.MedicalHistories.Add(history);
        }

        await _context.SaveChangesAsync();

        return Ok(new
        {
            success = true,
            patientId = patient.Id,
            patientRegistrationNumber = patient.PatientRegistrationNumber,
            fullName = patient.FullName,
            tokenNumber = token.TokenNumber,
            message = "New patient registered and added to active OPD queue successfully!"
        });
    }

    [HttpPost("doctor/create-online-prescription")]
    public async Task<IActionResult> CreateOnlinePrescription([FromBody] OnlinePrescriptionRequest req)
    {
        var patient = await _context.PatientProfiles.FindAsync(req.PatientProfileId);
        if (patient == null) return NotFound(new { message = "Patient not found." });

        var doctor = await _context.DoctorProfiles.FirstOrDefaultAsync();

        var consultation = new Consultation
        {
            PatientProfileId = patient.Id,
            DoctorProfileId = doctor?.Id ?? 1,
            ConsultationDate = DateTime.UtcNow,
            SubjectiveNotes = req.Symptoms ?? "Online Tele-Consultation",
            ObjectiveNotes = req.DoctorNotes ?? "Digital Prescription Issued",
            AssessmentNotes = req.Diagnosis ?? "General OPD Case",
            PlanNotes = req.LifestyleAdvice ?? string.Empty,
            IsFinalized = true,
            FinalizedAt = DateTime.UtcNow
        };
        _context.Consultations.Add(consultation);
        await _context.SaveChangesAsync();

        var prescriptionNumber = $"RX-{DateTime.UtcNow:yyyy}-{Random.Shared.Next(1000, 9999)}";
        var prescription = new Prescription
        {
            ConsultationId = consultation.Id,
            PrescriptionNumber = prescriptionNumber,
            IssuedAt = DateTime.UtcNow,
            Diagnosis = req.Diagnosis ?? "Clinical Findings",
            AdviceAndLifestyle = req.LifestyleAdvice ?? string.Empty,
            AyushPathyaApathya = req.DietaryAdvice ?? string.Empty,
            NextFollowUpDate = req.FollowUpDate
        };
        _context.Prescriptions.Add(prescription);
        await _context.SaveChangesAsync();

        if (req.Medicines != null && req.Medicines.Count > 0)
        {
            foreach (var m in req.Medicines)
            {
                _context.PrescriptionItems.Add(new PrescriptionItem
                {
                    PrescriptionId = prescription.Id,
                    MedicineName = m.Name,
                    Strength = m.Strength ?? "Standard",
                    DosageForm = m.Form ?? "Tablet",
                    Frequency = m.Frequency ?? "1-0-1",
                    Duration = m.Duration ?? "7 days",
                    Instructions = m.Instructions ?? "After food with warm water",
                    IsAyurvedicMedicine = m.IsAyurvedic
                });
            }
            await _context.SaveChangesAsync();
        }

        return Ok(new
        {
            success = true,
            prescriptionId = prescription.Id,
            prescriptionNumber = prescription.PrescriptionNumber,
            consultationId = consultation.Id,
            pdfUrl = $"/api/api/patient/{patient.Id}/casesheet/pdf?consultationId={consultation.Id}",
            message = "Online digital prescription generated successfully!"
        });
    }

    [HttpGet("patient/{patientId}/casesheet/pdf")]
    public async Task<IActionResult> DownloadCaseSheetPdf(int patientId, [FromQuery] int? consultationId = null)
    {
        var patient = await _context.PatientProfiles
            .Include(p => p.Hospital)
            .Include(p => p.MedicalHistories)
            .Include(p => p.AyushAssessments)
            .FirstOrDefaultAsync(p => p.Id == patientId);

        if (patient == null) return NotFound("Patient not found");

        var hospital = patient.Hospital ?? await _context.Hospitals.FirstOrDefaultAsync() ?? new Hospital
        {
            Name = "All India Institute of Ayurveda (AIIA)",
            Address = "Gautampuri, Sarita Vihar, Mathura Road",
            City = "New Delhi",
            RegistrationNumber = "AYUSH-DL-2026-001"
        };

        Consultation? consultation = null;
        if (consultationId.HasValue)
        {
            consultation = await _context.Consultations
                .Include(c => c.DoctorProfile).ThenInclude(d => d.User)
                .Include(c => c.Prescription).ThenInclude(p => p!.Items)
                .FirstOrDefaultAsync(c => c.Id == consultationId.Value);
        }
        else
        {
            consultation = await _context.Consultations
                .Include(c => c.DoctorProfile).ThenInclude(d => d.User)
                .Include(c => c.Prescription).ThenInclude(p => p!.Items)
                .Where(c => c.PatientProfileId == patientId)
                .OrderByDescending(c => c.ConsultationDate)
                .FirstOrDefaultAsync();
        }

        var doctor = consultation?.DoctorProfile ?? await _context.DoctorProfiles.Include(d => d.User).FirstOrDefaultAsync();
        var history = patient.MedicalHistories.OrderByDescending(h => h.RecordedAt).FirstOrDefault();
        var vitals = await _context.VitalSigns
            .Where(v => v.PatientProfileId == patientId)
            .OrderByDescending(v => v.RecordedAt)
            .FirstOrDefaultAsync();

        var prescription = consultation?.Prescription;

        byte[] pdfBytes = _pdfService.GenerateClinicalCaseSheet(
            hospital,
            patient,
            doctor,
            consultation,
            history,
            vitals,
            prescription
        );

        string fileName = $"MediCase_CaseSheet_{patient.PatientRegistrationNumber}_{DateTime.Now:yyyyMMdd}.pdf";
        return File(pdfBytes, "application/pdf", fileName);
    }
}

public class BmiRequest
{
    public decimal HeightCm { get; set; }
    public decimal WeightKg { get; set; }
}

public class ClinicalEncounterRequest
{
    public int PatientProfileId { get; set; }
    public int? DoctorProfileId { get; set; }

    // Symptoms
    public string? ChiefComplaint { get; set; }
    public string? Onset { get; set; }
    public string? Progression { get; set; }
    public string? Duration { get; set; }
    public string? Location { get; set; }
    public string? Severity { get; set; }
    public string? AggravatingFactors { get; set; }
    public string? RelievingFactors { get; set; }
    public string? AssociatedSymptoms { get; set; }

    // Vitals
    public VitalsInputDto? Vitals { get; set; }

    // Medical Background
    public bool HasDiabetes { get; set; }
    public bool HasHypertension { get; set; }
    public bool HasAsthma { get; set; }
    public bool HasHeartDisease { get; set; }
    public string? SurgicalHistory { get; set; }
    public string? FamilyHistory { get; set; }
    public string? DietType { get; set; }
    public string? SleepPattern { get; set; }

    // Allergies
    public string? DrugAllergies { get; set; }
    public string? FoodAllergies { get; set; }
    public string? EnvironmentalAllergies { get; set; }

    // Diagnosis & Notes
    public string? ProvisionalDiagnosis { get; set; }
    public string? DifferentialDiagnosis { get; set; }
    public string? ClinicalObservations { get; set; }
    public DateTime? FollowUpDate { get; set; }
    public string? LifestyleAdvice { get; set; }
    public string? DietaryAdvice { get; set; }

    // Medications
    public List<MedicationItemDto>? Medications { get; set; }
}

public class VitalsInputDto
{
    public int? SystolicBp { get; set; }
    public int? DiastolicBp { get; set; }
    public int? PulseRate { get; set; }
    public decimal? Temperature { get; set; }
    public int? RespiratoryRate { get; set; }
    public int? SpO2 { get; set; }
    public decimal? BloodGlucose { get; set; }
    public decimal? HeightCm { get; set; }
    public decimal? WeightKg { get; set; }
}

public class MedicationItemDto
{
    public string Name { get; set; } = string.Empty;
    public string? Strength { get; set; }
    public string? Form { get; set; }
    public string? Frequency { get; set; }
    public string? Duration { get; set; }
    public string? Instructions { get; set; }
    public bool IsAyurvedic { get; set; }
}

public class DoctorPatientRegisterRequest
{
    public string FullName { get; set; } = string.Empty;
    public string? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? BloodGroup { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? EmergencyContactName { get; set; }
    public string? EmergencyContactPhone { get; set; }
    public string? AbhaAddress { get; set; }
    public string? PreferredLanguage { get; set; }
    public string? InitialComplaint { get; set; }
    public string? DrugAllergies { get; set; }
    public bool IsEmergency { get; set; }
}

public class OnlinePrescriptionRequest
{
    public int PatientProfileId { get; set; }
    public string? Diagnosis { get; set; }
    public string? Symptoms { get; set; }
    public string? DoctorNotes { get; set; }
    public string? LifestyleAdvice { get; set; }
    public string? DietaryAdvice { get; set; }
    public DateTime? FollowUpDate { get; set; }
    public List<MedicationItemDto>? Medicines { get; set; }
}
