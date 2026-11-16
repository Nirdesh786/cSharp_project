using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using MediCase.Web.Models.Enums;

namespace MediCase.Web.Models.Entities;

public class Appointment
{
    [Key]
    public int Id { get; set; }

    public int PatientProfileId { get; set; }
    public virtual PatientProfile PatientProfile { get; set; } = null!;

    public int DoctorProfileId { get; set; }
    public virtual DoctorProfile DoctorProfile { get; set; } = null!;

    public int HospitalId { get; set; }
    public virtual Hospital Hospital { get; set; } = null!;

    public DateTime AppointmentDateTime { get; set; }
    public AppointmentStatus Status { get; set; } = AppointmentStatus.Scheduled;

    [MaxLength(200)]
    public string ReasonForVisit { get; set; } = string.Empty;

    public bool IsEmergency { get; set; } = false;
    public string? CancellationReason { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public virtual OpdToken? OpdToken { get; set; }
}

public class OpdToken
{
    [Key]
    public int Id { get; set; }

    public int AppointmentId { get; set; }
    public virtual Appointment Appointment { get; set; } = null!;

    public int HospitalId { get; set; }
    public virtual Hospital Hospital { get; set; } = null!;

    [Required, MaxLength(30)]
    public string TokenNumber { get; set; } = string.Empty; // e.g. OPD-A-012

    public QueuePriority Priority { get; set; } = QueuePriority.Normal;
    public int QueuePosition { get; set; }

    public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CalledAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public bool IsServed { get; set; } = false;
}

public class EmergencyAlert
{
    [Key]
    public int Id { get; set; }

    public int PatientProfileId { get; set; }
    public virtual PatientProfile PatientProfile { get; set; } = null!;

    public int HospitalId { get; set; }
    public virtual Hospital Hospital { get; set; } = null!;

    [Required, MaxLength(150)]
    public string TriggerSymptom { get; set; } = string.Empty;

    public string ClinicalExplanation { get; set; } = string.Empty;
    public DateTime TriggeredAt { get; set; } = DateTime.UtcNow;

    public bool IsAcknowledged { get; set; } = false;
    public string? AcknowledgedBy { get; set; }
    public DateTime? AcknowledgedAt { get; set; }
}

public class PharmacyMedicine
{
    [Key]
    public int Id { get; set; }

    public int HospitalId { get; set; }
    public virtual Hospital Hospital { get; set; } = null!;

    [Required, MaxLength(120)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(120)]
    public string GenericOrBotanicalName { get; set; } = string.Empty;

    [MaxLength(50)]
    public string Category { get; set; } = "Ayurvedic"; // Ayurvedic, Allopathic, Classical

    [MaxLength(50)]
    public string DosageForm { get; set; } = "Tablet"; // Vati, Kwath, Asava, Tablet, Capsule

    public int CurrentStockQuantity { get; set; } = 0;
    public int ReorderLevel { get; set; } = 15;

    public decimal UnitPrice { get; set; } = 0.0m;
    public bool IsLowStock => CurrentStockQuantity <= ReorderLevel;

    public virtual ICollection<MedicineBatch> Batches { get; set; } = new List<MedicineBatch>();
}

public class MedicineBatch
{
    [Key]
    public int Id { get; set; }

    public int PharmacyMedicineId { get; set; }
    public virtual PharmacyMedicine PharmacyMedicine { get; set; } = null!;

    [Required, MaxLength(50)]
    public string BatchNumber { get; set; } = string.Empty;

    public DateTime ExpiryDate { get; set; }
    public int Quantity { get; set; }
}

public class AuditLog
{
    [Key]
    public int Id { get; set; }

    public int? HospitalId { get; set; }
    public string? UserId { get; set; }
    public string Action { get; set; } = string.Empty; // "ViewMedicalRecord", "ApproveSummary", etc.
    public string EntityName { get; set; } = string.Empty;
    public string? EntityId { get; set; }
    public string IpAddress { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public string Details { get; set; } = string.Empty;
}

public class InAppNotification
{
    [Key]
    public int Id { get; set; }

    public string UserId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Category { get; set; } = "General"; // Appointment, Emergency, Prescription
    public bool IsRead { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
