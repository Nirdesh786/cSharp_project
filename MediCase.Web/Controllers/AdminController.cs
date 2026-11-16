using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MediCase.Web.Data;
using MediCase.Web.Models.Entities;

namespace MediCase.Web.Controllers;

[Authorize(Roles = "HospitalAdmin,SuperAdmin")]
public class AdminController : Controller
{
    private readonly ApplicationDbContext _context;

    public AdminController(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IActionResult> Index()
    {
        ViewBag.TotalPatients = await _context.PatientProfiles.CountAsync();
        ViewBag.TotalConsultations = await _context.Consultations.CountAsync();
        ViewBag.TotalPrescriptions = await _context.Prescriptions.CountAsync();
        ViewBag.ActiveEmergencyAlerts = await _context.EmergencyAlerts.CountAsync(e => !e.IsAcknowledged);

        var auditLogs = await _context.AuditLogs
            .OrderByDescending(a => a.Timestamp)
            .Take(20)
            .ToListAsync();

        ViewBag.AuditLogs = auditLogs;
        ViewBag.Hospitals = await _context.Hospitals.Include(h => h.Departments).ToListAsync();

        return View();
    }

    public async Task<IActionResult> HospitalDashboard()
    {
        return RedirectToAction(nameof(Index));
    }
}
