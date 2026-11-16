using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MediCase.Web.Data;
using MediCase.Web.Models.Entities;
using MediCase.Web.Models.Enums;
using MediCase.Web.Services.Interfaces;

namespace MediCase.Web.Controllers;

[Authorize(Roles = "Patient,Doctor,HospitalAdmin,SuperAdmin")]
public class PatientController : Controller
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IEmergencyDetectionService _emergencyService;
    private readonly IClinicalSummaryService _summaryService;
    private readonly IOcrExtractionService _ocrService;
    private readonly IWebHostEnvironment _env;

    public PatientController(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager,
        IEmergencyDetectionService emergencyService,
        IClinicalSummaryService summaryService,
        IOcrExtractionService ocrService,
        IWebHostEnvironment env)
    {
        _context = context;
        _userManager = userManager;
        _emergencyService = emergencyService;
        _summaryService = summaryService;
        _ocrService = ocrService;
        _env = env;
    }

    public async Task<IActionResult> Index()
    {
        var user = await _userManager.GetUserAsync(User);
        var patient = await _context.PatientProfiles
            .Include(p => p.MedicalHistories)
                .ThenInclude(m => m.ClinicalSummaries)
            .Include(p => p.AyushAssessments)
            .Include(p => p.Documents)
            .Include(p => p.Appointments)
                .ThenInclude(a => a.OpdToken)
            .Include(p => p.Consultations)
                .ThenInclude(c => c.Prescription)
            .FirstOrDefaultAsync(p => p.UserId == user!.Id)
            ?? await _context.PatientProfiles.FirstOrDefaultAsync();

        if (patient == null)
            return RedirectToAction("Register", "Account");

        return View(patient);
    }

    [HttpGet]
    public async Task<IActionResult> IntakeForm()
    {
        var user = await _userManager.GetUserAsync(User);
        var patient = await _context.PatientProfiles.FirstOrDefaultAsync(p => p.UserId == user!.Id)
            ?? await _context.PatientProfiles.FirstAsync();

        ViewBag.Patient = patient;
        return View(new MedicalHistory { PatientProfileId = patient.Id });
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> SaveIntakeForm(MedicalHistory model)
    {
        // 1. Evaluate Red Flags
        var eval = _emergencyService.EvaluateSymptoms(
            model.ChiefComplaint,
            $"{model.HpiOnset} {model.HpiProgression} {model.HpiCharacter}",
            $"{model.RosGeneral} {model.RosCardiovascular} {model.RosRespiratory}",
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
        model.InputMethod = "GuidedForm";
        _context.MedicalHistories.Add(model);
        await _context.SaveChangesAsync();

        // 2. Generate Draft Clinical Summary
        var summary = await _summaryService.GenerateSummaryAsync(model, null, null);
        _context.ClinicalSummaries.Add(summary);
        await _context.SaveChangesAsync();

        if (model.IsEmergencyFlagged)
        {
            TempData["EmergencyWarning"] = $"CRITICAL SAFETY ALERT: Detected urgent symptom ({model.EmergencyTriggerReason}). Please notify triage nursing staff immediately.";
        }

        return RedirectToAction("SummaryReview", new { historyId = model.Id });
    }

    [HttpGet]
    public async Task<IActionResult> VoiceInterview()
    {
        var user = await _userManager.GetUserAsync(User);
        var patient = await _context.PatientProfiles.FirstOrDefaultAsync(p => p.UserId == user!.Id)
            ?? await _context.PatientProfiles.FirstAsync();

        ViewBag.Patient = patient;
        return View();
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> SubmitVoiceIntake([FromBody] MedicalHistory intakeData)
    {
        if (intakeData == null) return BadRequest();

        intakeData.RecordedAt = DateTime.UtcNow;
        intakeData.InputMethod = "VoiceInterview";

        var eval = _emergencyService.EvaluateSymptoms(
            intakeData.ChiefComplaint,
            intakeData.HpiProgression,
            intakeData.RosCardiovascular,
            null,
            null
        );

        if (eval.IsEmergency)
        {
            intakeData.IsEmergencyFlagged = true;
            intakeData.EmergencyTriggerReason = eval.TriggerSymptom;

            var patient = await _context.PatientProfiles.FindAsync(intakeData.PatientProfileId);
            if (patient != null)
            {
                _context.EmergencyAlerts.Add(new EmergencyAlert
                {
                    PatientProfileId = patient.Id,
                    HospitalId = patient.HospitalId,
                    TriggerSymptom = eval.TriggerSymptom ?? "Voice-detected emergency",
                    ClinicalExplanation = eval.Explanation ?? "Voice interview keyword trigger.",
                    TriggeredAt = DateTime.UtcNow
                });
            }
        }

        _context.MedicalHistories.Add(intakeData);
        await _context.SaveChangesAsync();

        var summary = await _summaryService.GenerateSummaryAsync(intakeData, null, null);
        _context.ClinicalSummaries.Add(summary);
        await _context.SaveChangesAsync();

        return Json(new { success = true, historyId = intakeData.Id, isEmergency = intakeData.IsEmergencyFlagged });
    }

    public async Task<IActionResult> SummaryReview(int historyId)
    {
        var history = await _context.MedicalHistories
            .Include(h => h.PatientProfile)
            .Include(h => h.ClinicalSummaries)
            .FirstOrDefaultAsync(h => h.Id == historyId);

        if (history == null) return NotFound();

        var summary = history.ClinicalSummaries.OrderByDescending(s => s.GeneratedAt).FirstOrDefault();
        ViewBag.Summary = summary;

        return View(history);
    }

    [HttpGet]
    public async Task<IActionResult> UploadDocuments()
    {
        var user = await _userManager.GetUserAsync(User);
        var patient = await _context.PatientProfiles
            .Include(p => p.Documents)
            .FirstOrDefaultAsync(p => p.UserId == user!.Id)
            ?? await _context.PatientProfiles.Include(p => p.Documents).FirstAsync();

        ViewBag.Patient = patient;
        return View(patient.Documents.OrderByDescending(d => d.UploadedAt).ToList());
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> UploadDocument(IFormFile file, DocumentType docType, int patientId)
    {
        if (file == null || file.Length == 0)
        {
            ModelState.AddModelError("", "Please select a valid document file.");
            return RedirectToAction(nameof(UploadDocuments));
        }

        var uploadsFolder = Path.Combine(_env.ContentRootPath, "App_Data", "MedicalDocuments");
        if (!Directory.Exists(uploadsFolder)) Directory.CreateDirectory(uploadsFolder);

        var safeFileName = $"{Guid.NewGuid()}_{Path.GetFileName(file.FileName)}";
        var fullPath = Path.Combine(uploadsFolder, safeFileName);

        using (var stream = new FileStream(fullPath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Process with OCR extraction service
        var ocrResult = await _ocrService.ProcessDocumentAsync(fullPath, file.ContentType);

        var doc = new MedicalDocument
        {
            PatientProfileId = patientId,
            OriginalFileName = file.FileName,
            StoredFilePath = fullPath,
            ContentType = file.ContentType,
            FileSizeBytes = file.Length,
            DocType = docType,
            UploadedAt = DateTime.UtcNow,
            UploadedBy = "Patient/Staff",
            IsOcrProcessed = true,
            RawOcrText = ocrResult.RawText,
            ExtractedDiagnoses = ocrResult.Diagnoses,
            ExtractedMedicines = ocrResult.Medicines,
            ExtractedLabResults = ocrResult.LabResults,
            DoctorVerification = VerificationStatus.Pending
        };

        _context.MedicalDocuments.Add(doc);
        await _context.SaveChangesAsync();

        TempData["DocSuccess"] = $"Document '{file.FileName}' uploaded and OCR processed successfully for doctor verification.";
        return RedirectToAction(nameof(UploadDocuments));
    }
}
