using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MediCase.Web.Data;
using MediCase.Web.Models.Entities;

namespace MediCase.Web.Controllers;

[Authorize(Roles = "Nurse,Doctor,HospitalAdmin,SuperAdmin")]
public class NurseController : Controller
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public NurseController(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    public async Task<IActionResult> Index()
    {
        var patients = await _context.PatientProfiles
            .Include(p => p.Appointments)
            .OrderByDescending(p => p.CreatedAt)
            .Take(25)
            .ToListAsync();

        ViewBag.RecentVitals = await _context.VitalSigns
            .Include(v => v.PatientProfile)
            .OrderByDescending(v => v.RecordedAt)
            .Take(15)
            .ToListAsync();

        return View(patients);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> RecordVitals(VitalSigns vitals)
    {
        var user = await _userManager.GetUserAsync(User);
        vitals.RecordedBy = user?.FullName ?? "Staff Nurse";
        vitals.RecordedAt = DateTime.UtcNow;

        if (vitals.HeightCm.HasValue && vitals.WeightKg.HasValue && vitals.HeightCm.Value > 0)
        {
            var heightM = vitals.HeightCm.Value / 100m;
            vitals.Bmi = Math.Round(vitals.WeightKg.Value / (heightM * heightM), 1);
        }

        _context.VitalSigns.Add(vitals);
        await _context.SaveChangesAsync();

        TempData["VitalsSuccess"] = "Patient vital signs recorded and synced to doctor clinical dashboard.";
        return RedirectToAction(nameof(Index));
    }
}
