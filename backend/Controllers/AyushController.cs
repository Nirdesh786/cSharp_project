using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MediCase.Web.Data;
using MediCase.Web.Models.Entities;
using MediCase.Web.Models.Enums;

namespace MediCase.Web.Controllers;

[Authorize(Roles = "Doctor,HospitalAdmin,SuperAdmin")]
public class AyushController : Controller
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public AyushController(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    [HttpGet]
    public async Task<IActionResult> Assessment(int patientId, int? consultationId)
    {
        var patient = await _context.PatientProfiles.FindAsync(patientId);
        if (patient == null) return NotFound();

        ViewBag.Patient = patient;
        ViewBag.ConsultationId = consultationId;

        var existing = await _context.AyushAssessments
            .Where(a => a.PatientProfileId == patientId)
            .OrderByDescending(a => a.AssessmentDate)
            .FirstOrDefaultAsync();

        return View(existing ?? new AyushAssessment { PatientProfileId = patientId, ConsultationId = consultationId });
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> SaveAssessment(AyushAssessment model)
    {
        var user = await _userManager.GetUserAsync(User);
        model.AssessedByDoctorId = user?.Id ?? "Doctor";
        model.AssessmentDate = DateTime.UtcNow;

        if (model.Id == 0)
        {
            _context.AyushAssessments.Add(model);
        }
        else
        {
            _context.AyushAssessments.Update(model);
        }

        await _context.SaveChangesAsync();
        TempData["AyushSuccess"] = "Ayurvedic Clinical Assessment (Trividha, Ashtavidha & Dashavidha Pariksha) successfully recorded.";

        if (model.ConsultationId.HasValue)
        {
            return RedirectToAction("Consultation", "Doctor", new { patientId = model.PatientProfileId, appointmentId = (int?)null });
        }

        return RedirectToAction("Assessment", new { patientId = model.PatientProfileId });
    }
}
