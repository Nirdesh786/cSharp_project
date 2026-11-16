using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MediCase.Web.Data;
using MediCase.Web.Models.Entities;

namespace MediCase.Web.Controllers;

[Authorize(Roles = "Pharmacist,Doctor,HospitalAdmin,SuperAdmin")]
public class PharmacistController : Controller
{
    private readonly ApplicationDbContext _context;

    public PharmacistController(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IActionResult> Index()
    {
        var pendingPrescriptions = await _context.Prescriptions
            .Include(p => p.Items)
            .Include(p => p.Consultation)
                .ThenInclude(c => c.PatientProfile)
            .Include(p => p.Consultation)
                .ThenInclude(c => c.DoctorProfile)
            .OrderByDescending(p => p.IssuedAt)
            .ToListAsync();

        ViewBag.Medicines = await _context.PharmacyMedicines
            .OrderBy(m => m.CurrentStockQuantity)
            .ToListAsync();

        return View(pendingPrescriptions);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> DispensePrescription(int prescriptionId)
    {
        var rx = await _context.Prescriptions
            .Include(p => p.Items)
            .FirstOrDefaultAsync(p => p.Id == prescriptionId);

        if (rx == null) return NotFound();

        rx.IsDispensed = true;

        // Deduct matching inventory
        foreach (var item in rx.Items)
        {
            var med = await _context.PharmacyMedicines
                .FirstOrDefaultAsync(m => m.Name.ToLower() == item.MedicineName.ToLower());
            if (med != null && med.CurrentStockQuantity > 0)
            {
                med.CurrentStockQuantity = Math.Max(0, med.CurrentStockQuantity - 10);
            }
        }

        await _context.SaveChangesAsync();
        TempData["DispenseSuccess"] = $"Prescription {rx.PrescriptionNumber} marked as successfully dispensed.";
        return RedirectToAction(nameof(Index));
    }
}
