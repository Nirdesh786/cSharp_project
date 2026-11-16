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

    public ApiController(
        ApplicationDbContext context,
        SignInManager<ApplicationUser> signInManager,
        UserManager<ApplicationUser> userManager,
        IEmergencyDetectionService emergencyService,
        IClinicalSummaryService summaryService,
        IFhirExportService fhirService,
        IOcrExtractionService ocrService,
        IQrCodeService qrCodeService)
    {
        _context = context;
        _signInManager = signInManager;
        _userManager = userManager;
        _emergencyService = emergencyService;
        _summaryService = summaryService;
        _fhirService = fhirService;
        _ocrService = ocrService;
        _qrCodeService = qrCodeService;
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
}
