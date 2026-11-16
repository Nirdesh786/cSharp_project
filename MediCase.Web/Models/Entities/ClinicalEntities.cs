using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using MediCase.Web.Models.Enums;

namespace MediCase.Web.Models.Entities;

public class MedicalHistory
{
    [Key]
    public int Id { get; set; }

    public int PatientProfileId { get; set; }
    public virtual PatientProfile PatientProfile { get; set; } = null!;

    public DateTime RecordedAt { get; set; } = DateTime.UtcNow;

    // A. Chief Complaint
    [MaxLength(200)]
    public string ChiefComplaint { get; set; } = string.Empty;
    [MaxLength(50)]
    public string ComplaintDuration { get; set; } = string.Empty;
    [MaxLength(50)]
    public string ComplaintSeverity { get; set; } = string.Empty; // Mild, Moderate, Severe (1-10)
    [MaxLength(100)]
    public string ComplaintLocation { get; set; } = string.Empty;
    public string? AssociatedSymptoms { get; set; }

    // B. History of Present Illness (HPI / SOCRATES)
    public string? HpiOnset { get; set; }
    public string? HpiProgression { get; set; }
    public string? HpiCharacter { get; set; } // Throbbing, Sharp, Dull
    public string? HpiRadiation { get; set; }
    public string? HpiAggravatingFactors { get; set; }
    public string? HpiRelievingFactors { get; set; }
    public string? PreviousTreatmentsTaken { get; set; }

    // C. Past Medical History
    public bool HasDiabetes { get; set; }
    public bool HasHypertension { get; set; }
    public bool HasAsthma { get; set; }
    public bool HasHeartDisease { get; set; }
    public bool HasKidneyDisease { get; set; }
    public bool HasLiverDisease { get; set; }
    public string? OtherPastIllnesses { get; set; }

    // D. Surgical History
    public string? SurgicalHistoryNotes { get; set; }

    // E. Medication History
    public string? CurrentMedications { get; set; }
    public string? PreviousMedications { get; set; }
    public string? MedicationAdherence { get; set; }

    // F. Allergy History
    public bool HasDrugAllergies { get; set; }
    public string? DrugAllergiesDetails { get; set; }
    public string? FoodAllergiesDetails { get; set; }
    public string? OtherAllergiesDetails { get; set; }

    // G. Family History
    public string? FamilyHereditaryDiseases { get; set; }

    // H. Personal History
    public string? DietType { get; set; } // Vegetarian, Non-Vegetarian, Vegan
    public string? SleepPattern { get; set; }
    public string? ExerciseFrequency { get; set; }
    public string? SmokingHabit { get; set; }
    public string? AlcoholHabit { get; set; }
    public string? TobaccoUse { get; set; }
    public string? OccupationLifestyle { get; set; }

    // I. Review of Systems (ROS)
    public string? RosGeneral { get; set; }
    public string? RosCardiovascular { get; set; }
    public string? RosRespiratory { get; set; }
    public string? RosGastrointestinal { get; set; }
    public string? RosNeurological { get; set; }
    public string? RosMusculoskeletal { get; set; }
    public string? RosDermatological { get; set; }
    public string? RosGenitourinary { get; set; }
    public string? RosEndocrine { get; set; }

    // AI & Intake metadata
    public string InputMethod { get; set; } = "GuidedForm"; // "GuidedForm", "VoiceInterview", "Kiosk"
    public string LanguageUsed { get; set; } = "English";
    public bool IsEmergencyFlagged { get; set; } = false;
    public string? EmergencyTriggerReason { get; set; }

    public virtual ICollection<ClinicalSummary> ClinicalSummaries { get; set; } = new List<ClinicalSummary>();
}

public class VitalSigns
{
    [Key]
    public int Id { get; set; }

    public int PatientProfileId { get; set; }
    public virtual PatientProfile PatientProfile { get; set; } = null!;

    public int? ConsultationId { get; set; }
    public virtual Consultation? Consultation { get; set; }

    public DateTime RecordedAt { get; set; } = DateTime.UtcNow;
    public string RecordedBy { get; set; } = "Nurse";

    public decimal? TemperatureFahrenheit { get; set; }
    public int? BloodPressureSystolic { get; set; }
    public int? BloodPressureDiastolic { get; set; }
    public int? PulseRateBpm { get; set; }
    public int? RespiratoryRateBpm { get; set; }
    public int? SpO2Percentage { get; set; }
    public decimal? WeightKg { get; set; }
    public decimal? HeightCm { get; set; }
    public decimal? Bmi { get; set; }
    public decimal? BloodGlucoseMgDl { get; set; }
}

public class AyushAssessment
{
    [Key]
    public int Id { get; set; }

    public int PatientProfileId { get; set; }
    public virtual PatientProfile PatientProfile { get; set; } = null!;

    public int? ConsultationId { get; set; }
    public virtual Consultation? Consultation { get; set; }

    public DateTime AssessmentDate { get; set; } = DateTime.UtcNow;
    public string AssessedByDoctorId { get; set; } = string.Empty;

    // A. Trividha Pariksha (Threefold examination)
    public string? DarshanaNotes { get; set; }   // Visual inspection
    public string? SparshanaNotes { get; set; }  // Palpation & tactile
    public string? PrashnaNotes { get; set; }    // Interrogation & history

    // B. Ashtavidha Pariksha (Eightfold clinical examination)
    [MaxLength(100)] public string? NadiPariksha { get; set; }    // Pulse (Vata/Pitta/Kapha)
    [MaxLength(100)] public string? MutraPariksha { get; set; }   // Urine
    [MaxLength(100)] public string? MalaPariksha { get; set; }    // Stool
    [MaxLength(100)] public string? JihvaPariksha { get; set; }   // Tongue
    [MaxLength(100)] public string? ShabdaPariksha { get; set; }  // Voice/Speech
    [MaxLength(100)] public string? SparshaPariksha { get; set; } // Skin/Touch
    [MaxLength(100)] public string? DrikPariksha { get; set; }    // Eyes/Vision
    [MaxLength(100)] public string? AkritiPariksha { get; set; }  // General appearance/facies

    // C. Dashavidha Pariksha (Tenfold patient assessment)
    [MaxLength(100)] public string? Prakriti { get; set; }       // Constitution (Vata-Pitta, Pitta-Kapha, etc.)
    [MaxLength(100)] public string? Vikriti { get; set; }        // Current pathological state
    [MaxLength(100)] public string? Sara { get; set; }           // Tissue excellence
    [MaxLength(100)] public string? Samhanana { get; set; }      // Body build / compactness
    [MaxLength(100)] public string? Pramana { get; set; }        // Anthropometry
    [MaxLength(100)] public string? Satmya { get; set; }         // Adaptability / habituation
    [MaxLength(100)] public string? Sattva { get; set; }         // Mental strength (Pravara/Madhyama/Avara)
    [MaxLength(100)] public string? AharaShakti { get; set; }    // Digestive & intake power
    [MaxLength(100)] public string? VyayamaShakti { get; set; }  // Physical endurance / exercise capacity
    [MaxLength(100)] public string? Vaya { get; set; }           // Age factor

    // D. Additional Ayurvedic Diagnostics
    [MaxLength(100)] public string? Agni { get; set; }           // Vishama, Tikshna, Manda, Sama
    [MaxLength(100)] public string? Koshtha { get; set; }        // Krura, Mridu, Madhyama
    public string? DoshaImbalance { get; set; }                  // Dominant dosha aggravation
    public string? DhatuInvolved { get; set; }                   // Rasa, Rakta, Mamsa, Meda, Asthi, Majja, Shukra
    public string? SrotasInvolved { get; set; }                  // Body channels
    public string? NidanaDetails { get; set; }                   // Etiological factors
    public string? SampraptiGhataka { get; set; }               // Pathogenesis breakdown
    public string? ChikitsaSutra { get; set; }                   // Line of Ayurvedic treatment
}
