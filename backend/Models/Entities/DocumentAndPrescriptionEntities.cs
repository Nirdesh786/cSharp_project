using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using MediCase.Web.Models.Enums;

namespace MediCase.Web.Models.Entities;

public class MedicalDocument
{
    [Key]
    public int Id { get; set; }

    public int PatientProfileId { get; set; }
    public virtual PatientProfile PatientProfile { get; set; } = null!;

    public int? ConsultationId { get; set; }
    public virtual Consultation? Consultation { get; set; }

    [Required, MaxLength(200)]
    public string OriginalFileName { get; set; } = string.Empty;

    [Required, MaxLength(300)]
    public string StoredFilePath { get; set; } = string.Empty;

    [MaxLength(50)]
    public string ContentType { get; set; } = string.Empty;

    public long FileSizeBytes { get; set; }
    public DocumentType DocType { get; set; } = DocumentType.LabReport;

    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    public string UploadedBy { get; set; } = string.Empty;

    // OCR & Extraction
    public bool IsOcrProcessed { get; set; } = false;
    public string? RawOcrText { get; set; }
    public string? ExtractedDiagnoses { get; set; }
    public string? ExtractedMedicines { get; set; }
    public string? ExtractedLabResults { get; set; } // JSON or structured key-values
    public DateTime? ExtractedReportDate { get; set; }

    public VerificationStatus DoctorVerification { get; set; } = VerificationStatus.Pending;
    public string? DoctorNotes { get; set; }
    public DateTime? VerifiedAt { get; set; }
}

public class ClinicalSummary
{
    [Key]
    public int Id { get; set; }

    public int MedicalHistoryId { get; set; }
    public virtual MedicalHistory MedicalHistory { get; set; } = null!;

    public int? ConsultationId { get; set; }
    public virtual Consultation? Consultation { get; set; }

    public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;
    public string GeneratorModel { get; set; } = "Local Clinical Engine"; // Rule-based or Ollama

    public SummaryStatus Status { get; set; } = SummaryStatus.Draft;

    // Summary sections
    public string ExecutiveSummary { get; set; } = string.Empty;
    public string HpiNarrative { get; set; } = string.Empty;
    public string PastHistoryRecap { get; set; } = string.Empty;
    public string MedicationsAndAllergies { get; set; } = string.Empty;
    public string AyushObservationsSummary { get; set; } = string.Empty;
    public string MissingInformationFlags { get; set; } = string.Empty;
    public string RedFlagsUrgentAttention { get; set; } = string.Empty;

    // Multi-language view
    public string? SummaryHindi { get; set; }

    // Doctor Verification Audit
    public string? ApprovedByDoctorId { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? DoctorEdits { get; set; }
}

public class Consultation
{
    [Key]
    public int Id { get; set; }

    public int PatientProfileId { get; set; }
    public virtual PatientProfile PatientProfile { get; set; } = null!;

    public int DoctorProfileId { get; set; }
    public virtual DoctorProfile DoctorProfile { get; set; } = null!;

    public int? AppointmentId { get; set; }
    public virtual Appointment? Appointment { get; set; }

    public DateTime ConsultationDate { get; set; } = DateTime.UtcNow;

    // Clinical Notes & Dictation
    public string SubjectiveNotes { get; set; } = string.Empty;
    public string ObjectiveNotes { get; set; } = string.Empty;
    public string AssessmentNotes { get; set; } = string.Empty; // Provisional Diagnosis
    public string PlanNotes { get; set; } = string.Empty;       // Treatment / Investigations

    public string? ClinicalDictationAudioPath { get; set; }
    public string? TranscribedDictationText { get; set; }

    public bool IsFinalized { get; set; } = false;
    public DateTime? FinalizedAt { get; set; }

    public virtual Prescription? Prescription { get; set; }
    public virtual AyushAssessment? AyushAssessment { get; set; }
    public virtual ICollection<VitalSigns> Vitals { get; set; } = new List<VitalSigns>();
}

public class Prescription
{
    [Key]
    public int Id { get; set; }

    public int ConsultationId { get; set; }
    public virtual Consultation Consultation { get; set; } = null!;

    [Required, MaxLength(50)]
    public string PrescriptionNumber { get; set; } = string.Empty; // e.g. RX-2026-0001

    public DateTime IssuedAt { get; set; } = DateTime.UtcNow;

    public string Diagnosis { get; set; } = string.Empty;
    public string AdviceAndLifestyle { get; set; } = string.Empty;
    public string AyushPathyaApathya { get; set; } = string.Empty; // Do's and Don'ts

    public DateTime? NextFollowUpDate { get; set; }
    public bool IsDispensed { get; set; } = false;

    public virtual ICollection<PrescriptionItem> Items { get; set; } = new List<PrescriptionItem>();
}

public class PrescriptionItem
{
    [Key]
    public int Id { get; set; }

    public int PrescriptionId { get; set; }
    public virtual Prescription Prescription { get; set; } = null!;

    [Required, MaxLength(100)]
    public string MedicineName { get; set; } = string.Empty;

    [MaxLength(50)]
    public string Strength { get; set; } = string.Empty; // 500mg, 10ml, etc.

    [MaxLength(50)]
    public string DosageForm { get; set; } = string.Empty; // Tablet, Syrup, Vati, Kwatha, Churna

    [MaxLength(50)]
    public string Frequency { get; set; } = "1-0-1"; // OD, BD, TDS or 1-0-1

    [MaxLength(50)]
    public string Duration { get; set; } = "5 days";

    [MaxLength(200)]
    public string Instructions { get; set; } = "After food with warm water";

    public bool IsAyurvedicMedicine { get; set; } = false;
}
