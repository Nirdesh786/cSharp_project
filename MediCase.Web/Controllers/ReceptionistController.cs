using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MediCase.Web.Data;
using MediCase.Web.Models.Entities;
using MediCase.Web.Models.Enums;

namespace MediCase.Web.Controllers;

[Authorize(Roles = "Receptionist,Nurse,Doctor,HospitalAdmin,SuperAdmin")]
public class ReceptionistController : Controller
{
    private readonly ApplicationDbContext _context;

    public ReceptionistController(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IActionResult> Index()
    {
        var tokens = await _context.OpdTokens
            .Include(t => t.Appointment)
                .ThenInclude(a => a.PatientProfile)
            .Include(t => t.Appointment)
                .ThenInclude(a => a.DoctorProfile)
                    .ThenInclude(d => d.Department)
            .OrderByDescending(t => t.Priority == QueuePriority.Emergency)
            .ThenBy(t => t.QueuePosition)
            .ToListAsync();

        ViewBag.Doctors = await _context.DoctorProfiles
            .Include(d => d.Department)
            .Include(d => d.User)
            .Where(d => d.IsAvailableToday)
            .ToListAsync();

        return View(tokens);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> GenerateToken(int patientId, int doctorId, QueuePriority priority, string reason)
    {
        var patient = await _context.PatientProfiles.FindAsync(patientId);
        var doctor = await _context.DoctorProfiles.Include(d => d.Department).FirstOrDefaultAsync(d => d.Id == doctorId);

        if (patient == null || doctor == null) return NotFound();

        var appt = new Appointment
        {
            PatientProfileId = patient.Id,
            DoctorProfileId = doctor.Id,
            HospitalId = doctor.Department.HospitalId,
            AppointmentDateTime = DateTime.UtcNow,
            Status = AppointmentStatus.CheckedIn,
            ReasonForVisit = reason ?? "OPD Consultation",
            IsEmergency = priority == QueuePriority.Emergency
        };

        _context.Appointments.Add(appt);
        await _context.SaveChangesAsync();

        var todayCount = await _context.OpdTokens.CountAsync(t => t.HospitalId == doctor.Department.HospitalId && t.GeneratedAt.Date == DateTime.Today) + 1;
        var tokenCode = $"OPD-{doctor.Department.Name.Substring(0, 3).ToUpper()}-{todayCount:D3}";

        var token = new OpdToken
        {
            AppointmentId = appt.Id,
            HospitalId = doctor.Department.HospitalId,
            TokenNumber = tokenCode,
            Priority = priority,
            QueuePosition = todayCount,
            GeneratedAt = DateTime.UtcNow,
            IsServed = false
        };

        _context.OpdTokens.Add(token);
        await _context.SaveChangesAsync();

        TempData["TokenSuccess"] = $"OPD Token {tokenCode} successfully generated for {patient.FullName}.";
        return RedirectToAction(nameof(Index));
    }
}
