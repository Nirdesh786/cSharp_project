using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.AspNetCore.Identity;
using MediCase.Web.Models.Enums;

namespace MediCase.Web.Models.Entities;

public class ApplicationUser : IdentityUser
{
    [MaxLength(100)]
    public string FullName { get; set; } = string.Empty;

    public UserRoleType RoleType { get; set; } = UserRoleType.Patient;

    public int? HospitalId { get; set; }
    public virtual Hospital? Hospital { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;

    // Navigation links
    public virtual DoctorProfile? DoctorProfile { get; set; }
    public virtual PatientProfile? PatientProfile { get; set; }
}

public class Hospital
{
    [Key]
    public int Id { get; set; }

    [Required, MaxLength(150)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(50)]
    public string RegistrationNumber { get; set; } = string.Empty;

    [MaxLength(250)]
    public string Address { get; set; } = string.Empty;

    [MaxLength(100)]
    public string City { get; set; } = string.Empty;

    [MaxLength(50)]
    public string State { get; set; } = string.Empty;

    [MaxLength(20)]
    public string ContactPhone { get; set; } = string.Empty;

    [MaxLength(100)]
    public string ContactEmail { get; set; } = string.Empty;

    public bool IsAyushInstitute { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public virtual ICollection<Department> Departments { get; set; } = new List<Department>();
    public virtual ICollection<ApplicationUser> StaffMembers { get; set; } = new List<ApplicationUser>();
}

public class Department
{
    [Key]
    public int Id { get; set; }

    public int HospitalId { get; set; }
    public virtual Hospital Hospital { get; set; } = null!;

    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(250)]
    public string Description { get; set; } = string.Empty;

    public bool IsAyushWing { get; set; } = false;

    public virtual ICollection<DoctorProfile> Doctors { get; set; } = new List<DoctorProfile>();
}

public class DoctorProfile
{
    [Key]
    public int Id { get; set; }

    [Required]
    public string UserId { get; set; } = string.Empty;
    [ForeignKey(nameof(UserId))]
    public virtual ApplicationUser User { get; set; } = null!;

    public int DepartmentId { get; set; }
    public virtual Department Department { get; set; } = null!;

    [MaxLength(50)]
    public string MedicalRegistrationNumber { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Specialization { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Qualification { get; set; } = string.Empty;

    public bool IsAyurvedicPractitioner { get; set; } = false;
    public bool IsAvailableToday { get; set; } = true;

    public virtual ICollection<Consultation> Consultations { get; set; } = new List<Consultation>();
}

public class PatientProfile
{
    [Key]
    public int Id { get; set; }

    public string? UserId { get; set; }
    [ForeignKey(nameof(UserId))]
    public virtual ApplicationUser? User { get; set; }

    [Required, MaxLength(50)]
    public string PatientRegistrationNumber { get; set; } = string.Empty; // e.g. MC-2026-00001

    [Required, MaxLength(100)]
    public string FullName { get; set; } = string.Empty;

    [DataType(DataType.Date)]
    public DateTime DateOfBirth { get; set; }

    public GenderType Gender { get; set; } = GenderType.Male;
    public BloodGroupType BloodGroup { get; set; } = BloodGroupType.Unknown;

    [Required, MaxLength(20)]
    public string PhoneNumber { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(300)]
    public string Address { get; set; } = string.Empty;

    [MaxLength(100)]
    public string EmergencyContactName { get; set; } = string.Empty;

    [MaxLength(20)]
    public string EmergencyContactPhone { get; set; } = string.Empty;

    [MaxLength(50)]
    public string? AbhaAddress { get; set; } // e.g., user@abdm

    [MaxLength(50)]
    public string? AbhaNumber { get; set; } // 14-digit ABHA with consent

    public string? QrCodeBase64 { get; set; }
    public string PreferredLanguage { get; set; } = "English";

    public int HospitalId { get; set; }
    public virtual Hospital Hospital { get; set; } = null!;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Clinical Links
    public virtual ICollection<MedicalHistory> MedicalHistories { get; set; } = new List<MedicalHistory>();
    public virtual ICollection<AyushAssessment> AyushAssessments { get; set; } = new List<AyushAssessment>();
    public virtual ICollection<MedicalDocument> Documents { get; set; } = new List<MedicalDocument>();
    public virtual ICollection<Consultation> Consultations { get; set; } = new List<Consultation>();
    public virtual ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
    public virtual ICollection<EmergencyAlert> EmergencyAlerts { get; set; } = new List<EmergencyAlert>();
    public virtual ICollection<PatientConsent> Consents { get; set; } = new List<PatientConsent>();
}

public class PatientConsent
{
    [Key]
    public int Id { get; set; }

    public int PatientProfileId { get; set; }
    public virtual PatientProfile PatientProfile { get; set; } = null!;

    [MaxLength(100)]
    public string ConsentPurpose { get; set; } = "Clinical Care and ABDM Health Information Exchange";

    public ConsentStatus Status { get; set; } = ConsentStatus.Granted;
    public DateTime GrantedAt { get; set; } = DateTime.UtcNow;
    public DateTime? RevokedAt { get; set; }
    public string GrantedBy { get; set; } = "Patient Self";
}
