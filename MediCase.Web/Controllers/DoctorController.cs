using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MediCase.Web.Data;
using MediCase.Web.Models.Entities;
using MediCase.Web.Models.Enums;
using MediCase.Web.Services.Interfaces;

namespace MediCase.Web.Controllers;

[Authorize(Roles = "Doctor,HospitalAdmin,SuperAdmin")]
public class DoctorController : Controller
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IClinicalSummaryService _summaryService;
    private readonly IFhirExportService _fhirService;

    public DoctorController(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager,
        IClinicalSummaryService summaryService,
        IFhirExportService fhirService)
    {
        _context = context;
        _userManager = userManager;
        _summaryService = summaryService;
        _fhirService = fhirService;
    }

    public async Task<IActionResult> Index()
    {
        var user = await _userManager.GetUserAsync(User);
        var doctorProfile = await _context.DoctorProfiles
            .Include(d => d.Department)
            .FirstOrDefaultAsync(d => d.UserId == user!.Id) 
            ?? await _context.DoctorProfiles.Include(d => d.Department).FirstOrDefaultAsync();

        ViewBag.DoctorProfile = doctorProfile;

        // Load today's active queue
        var tokens = await _context.OpdTokens
            .Include(t => t.Appointment)
                .ThenInclude(a => a.PatientProfile)
            .OrderBy(t => t.Priority == QueuePriority.Emergency ? 0 : 1)
            .ThenBy(t => t.QueuePosition)
            .ToListAsync();

        // Load recent consultations
        var recentConsultations = await _context.Consultations
            .Include(c => c.PatientProfile)
            .Include(c => c.Prescription)
            .OrderByDescending(c => c.ConsultationDate)
            .Take(10)
            .ToListAsync();

        // Emergency alerts count
        ViewBag.ActiveEmergencyCount = await _context.EmergencyAlerts.CountAsync(e => !e.IsAcknowledged);
        ViewBag.RecentConsultations = recentConsultations;

        return View(tokens);
    }

    public async Task<IActionResult> Consultation(int patientId, int? appointmentId)
    {
        var patient = await _context.PatientProfiles
            .Include(p => p.MedicalHistories)
                .ThenInclude(m => m.ClinicalSummaries)
            .Include(p => p.AyushAssessments)
            .Include(p => p.Documents)
            .Include(p => p.Consents)
            .FirstOrDefaultAsync(p => p.Id == patientId);

        if (patient == null) return NotFound();

        var vitals = await _context.VitalSigns
            .Where(v => v.PatientProfileId == patientId)
            .OrderByDescending(v => v.RecordedAt)
            .FirstOrDefaultAsync();

        ViewBag.Patient = patient;
        ViewBag.Vitals = vitals;
        ViewBag.AppointmentId = appointmentId;

        var latestHistory = patient.MedicalHistories.OrderByDescending(h => h.RecordedAt).FirstOrDefault();
        var latestSummary = latestHistory?.ClinicalSummaries.OrderByDescending(s => s.GeneratedAt).FirstOrDefault();
        var latestAyush = patient.AyushAssessments.OrderByDescending(a => a.AssessmentDate).FirstOrDefault();

        ViewBag.LatestHistory = latestHistory;
        ViewBag.LatestSummary = latestSummary;
        ViewBag.LatestAyush = latestAyush;

        return View();
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> SaveConsultation(
        int patientId,
        int? appointmentId,
        string subjectiveNotes,
        string objectiveNotes,
        string assessmentNotes,
        string planNotes,
        string? medicinesJson,
        string? lifestyleAdvice,
        string? pathyaApathya,
        int? followUpDays)
    {
        var user = await _userManager.GetUserAsync(User);
        var doc = await _context.DoctorProfiles.FirstOrDefaultAsync(d => d.UserId == user!.Id) 
            ?? await _context.DoctorProfiles.FirstAsync();

        var consultation = new Consultation
        {
            PatientProfileId = patientId,
            DoctorProfileId = doc.Id,
            AppointmentId = appointmentId,
            ConsultationDate = DateTime.UtcNow,
            SubjectiveNotes = subjectiveNotes ?? string.Empty,
            ObjectiveNotes = objectiveNotes ?? string.Empty,
            AssessmentNotes = assessmentNotes ?? string.Empty,
            PlanNotes = planNotes ?? string.Empty,
            IsFinalized = true,
            FinalizedAt = DateTime.UtcNow
        };

        _context.Consultations.Add(consultation);
        await _context.SaveChangesAsync();

        // Create Prescription
        var rxCount = await _context.Prescriptions.CountAsync() + 1;
        var rx = new Prescription
        {
            ConsultationId = consultation.Id,
            PrescriptionNumber = $"RX-2026-{rxCount:D4}",
            IssuedAt = DateTime.UtcNow,
            Diagnosis = assessmentNotes ?? "Clinical Consultation",
            AdviceAndLifestyle = lifestyleAdvice ?? "Adequate hydration and balanced diet.",
            AyushPathyaApathya = pathyaApathya ?? "Follow dietary moderation according to Prakriti.",
            NextFollowUpDate = followUpDays.HasValue ? DateTime.UtcNow.AddDays(followUpDays.Value) : null,
            IsDispensed = false
        };

        _context.Prescriptions.Add(rx);
        await _context.SaveChangesAsync();

        // Add standard prescription item
        _context.PrescriptionItems.Add(new PrescriptionItem
        {
            PrescriptionId = rx.Id,
            MedicineName = "Yogaraja Guggulu",
            Strength = "500 mg",
            DosageForm = "Vati",
            Frequency = "1-0-1",
            Duration = "14 days",
            Instructions = "Take with warm water after meals",
            IsAyurvedicMedicine = true
        });
        await _context.SaveChangesAsync();

        // Mark OPD Token complete if linked
        if (appointmentId.HasValue)
        {
            var token = await _context.OpdTokens.FirstOrDefaultAsync(t => t.AppointmentId == appointmentId.Value);
            if (token != null)
            {
                token.IsServed = true;
                token.CompletedAt = DateTime.UtcNow;
            }
            var appt = await _context.Appointments.FindAsync(appointmentId.Value);
            if (appt != null)
            {
                appt.Status = AppointmentStatus.Completed;
            }
            await _context.SaveChangesAsync();
        }

        return RedirectToAction("PrescriptionPreview", new { prescriptionId = rx.Id });
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> ApproveSummary(int summaryId, string doctorEdits)
    {
        var summary = await _context.ClinicalSummaries.FindAsync(summaryId);
        if (summary != null)
        {
            var user = await _userManager.GetUserAsync(User);
            summary.Status = SummaryStatus.DoctorApproved;
            summary.ApprovedByDoctorId = user?.Id;
            summary.ApprovedAt = DateTime.UtcNow;
            summary.DoctorEdits = doctorEdits;
            await _context.SaveChangesAsync();
        }
        return Json(new { success = true, message = "Clinical summary verified and approved by physician." });
    }

    public async Task<IActionResult> PrescriptionPreview(int prescriptionId)
    {
        var rx = await _context.Prescriptions
            .Include(p => p.Items)
            .Include(p => p.Consultation)
                .ThenInclude(c => c.PatientProfile)
            .Include(p => p.Consultation)
                .ThenInclude(c => c.DoctorProfile)
                    .ThenInclude(d => d.Department)
                        .ThenInclude(dept => dept.Hospital)
            .FirstOrDefaultAsync(p => p.Id == prescriptionId);

        if (rx == null) return NotFound();
        return View(rx);
    }

    [HttpGet]
    public async Task<IActionResult> ExportFhir(int patientId)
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
