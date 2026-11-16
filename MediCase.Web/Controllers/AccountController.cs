using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using MediCase.Web.Data;
using MediCase.Web.Models.Entities;
using MediCase.Web.Models.Enums;
using MediCase.Web.Models.ViewModels;
using MediCase.Web.Services.Interfaces;

namespace MediCase.Web.Controllers;

public class AccountController : Controller
{
    private readonly SignInManager<ApplicationUser> _signInManager;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ApplicationDbContext _context;
    private readonly IQrCodeService _qrCodeService;

    public AccountController(
        SignInManager<ApplicationUser> signInManager,
        UserManager<ApplicationUser> userManager,
        ApplicationDbContext context,
        IQrCodeService qrCodeService)
    {
        _signInManager = signInManager;
        _userManager = userManager;
        _context = context;
        _qrCodeService = qrCodeService;
    }

    [HttpGet]
    public IActionResult Login(string? returnUrl = null)
    {
        ViewData["ReturnUrl"] = returnUrl;
        return View(new LoginViewModel());
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Login(LoginViewModel model, string? returnUrl = null)
    {
        ViewData["ReturnUrl"] = returnUrl;
        if (!ModelState.IsValid)
            return View(model);

        var user = await _userManager.FindByEmailAsync(model.Email);
        if (user == null || !user.IsActive)
        {
            ModelState.AddModelError(string.Empty, "Invalid login credentials or inactive account.");
            return View(model);
        }

        var result = await _signInManager.PasswordSignInAsync(user, model.Password, model.RememberMe, lockoutOnFailure: false);
        if (result.Succeeded)
        {
            // Route based on role
            return user.RoleType switch
            {
                UserRoleType.SuperAdmin => RedirectToAction("Index", "Admin"),
                UserRoleType.HospitalAdmin => RedirectToAction("HospitalDashboard", "Admin"),
                UserRoleType.Doctor => RedirectToAction("Index", "Doctor"),
                UserRoleType.Nurse => RedirectToAction("Index", "Nurse"),
                UserRoleType.Receptionist => RedirectToAction("Index", "Receptionist"),
                UserRoleType.Pharmacist => RedirectToAction("Index", "Pharmacist"),
                UserRoleType.Patient => RedirectToAction("Index", "Patient"),
                _ => RedirectToAction("Index", "Home")
            };
        }

        ModelState.AddModelError(string.Empty, "Invalid email or password.");
        return View(model);
    }

    [HttpGet]
    public IActionResult Register()
    {
        return View(new PatientSelfRegistrationViewModel());
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Register(PatientSelfRegistrationViewModel model)
    {
        if (!ModelState.IsValid)
            return View(model);

        if (!model.ConsentToDigitalRecords)
        {
            ModelState.AddModelError(nameof(model.ConsentToDigitalRecords), "Consent to create digital health records is required.");
            return View(model);
        }

        var existingUser = await _userManager.FindByEmailAsync(model.Email);
        if (existingUser != null)
        {
            ModelState.AddModelError(nameof(model.Email), "Email is already registered. Please log in.");
            return View(model);
        }

        var hospital = _context.Hospitals.FirstOrDefault() ?? throw new InvalidOperationException("Hospital not initialized.");

        var user = new ApplicationUser
        {
            UserName = model.Email,
            Email = model.Email,
            FullName = model.FullName,
            RoleType = UserRoleType.Patient,
            HospitalId = hospital.Id,
            EmailConfirmed = true
        };

        var createResult = await _userManager.CreateAsync(user, model.Password);
        if (!createResult.Succeeded)
        {
            foreach (var err in createResult.Errors)
            {
                ModelState.AddModelError(string.Empty, err.Description);
            }
            return View(model);
        }

        await _userManager.AddToRoleAsync(user, UserRoleType.Patient.ToString());

        // Generate MRN
        var count = _context.PatientProfiles.Count() + 1;
        var mrn = $"MC-2026-{count:D4}";

        Enum.TryParse<GenderType>(model.Gender, true, out var genderEnum);
        Enum.TryParse<BloodGroupType>(model.BloodGroup, true, out var bloodEnum);

        var qrCode = _qrCodeService.GeneratePatientQrCode(mrn, model.FullName, model.AbhaAddress ?? "N/A");

        var profile = new PatientProfile
        {
            UserId = user.Id,
            PatientRegistrationNumber = mrn,
            FullName = model.FullName,
            DateOfBirth = model.DateOfBirth,
            Gender = genderEnum,
            BloodGroup = bloodEnum,
            PhoneNumber = model.PhoneNumber,
            Email = model.Email,
            Address = model.Address,
            EmergencyContactName = model.EmergencyContactName,
            EmergencyContactPhone = model.EmergencyContactPhone,
            AbhaAddress = model.AbhaAddress,
            QrCodeBase64 = qrCode,
            PreferredLanguage = model.PreferredLanguage,
            HospitalId = hospital.Id,
            CreatedAt = DateTime.UtcNow
        };

        _context.PatientProfiles.Add(profile);
        await _context.SaveChangesAsync();

        // Add Consent
        _context.PatientConsents.Add(new PatientConsent
        {
            PatientProfileId = profile.Id,
            ConsentPurpose = "Digital Medical History, Voice Interview & OPD Consultation",
            Status = ConsentStatus.Granted,
            GrantedAt = DateTime.UtcNow,
            GrantedBy = "Patient Self-Registration"
        });
        await _context.SaveChangesAsync();

        await _signInManager.SignInAsync(user, isPersistent: false);
        return RedirectToAction("Index", "Patient");
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Logout()
    {
        await _signInManager.SignOutAsync();
        return RedirectToAction("Index", "Home");
    }

    [HttpGet]
    public IActionResult AccessDenied()
    {
        return View();
    }
}
