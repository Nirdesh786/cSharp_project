using System.Text;
using System.Text.RegularExpressions;
using MediCase.Web.Models.Entities;
using MediCase.Web.Models.Enums;
using MediCase.Web.Services.Interfaces;

namespace MediCase.Web.Services.Implementations;

public class ClinicalSummaryService : IClinicalSummaryService
{
    public Task<ClinicalSummary> GenerateSummaryAsync(MedicalHistory history, AyushAssessment? ayushAssessment, VitalSigns? vitals)
    {
        var summary = new ClinicalSummary
        {
            MedicalHistoryId = history.Id,
            GeneratedAt = DateTime.UtcNow,
            GeneratorModel = "MediCase Intelligent Clinical Summarizer (Rule-Engine & NLP)",
            Status = SummaryStatus.Draft
        };

        // 1. Executive Summary
        var execBuilder = new StringBuilder();
        execBuilder.Append($"Patient presenting with primary complaint of '{history.ChiefComplaint}'. ");
        if (!string.IsNullOrWhiteSpace(history.ComplaintDuration))
            execBuilder.Append($"Duration: {history.ComplaintDuration}. ");
        if (!string.IsNullOrWhiteSpace(history.ComplaintSeverity))
            execBuilder.Append($"Severity index: {history.ComplaintSeverity}. ");
        if (history.HasHypertension || history.HasDiabetes || history.HasHeartDisease || history.HasAsthma)
        {
            var chronic = new List<string>();
            if (history.HasHypertension) chronic.Add("Hypertension");
            if (history.HasDiabetes) chronic.Add("Diabetes Mellitus");
            if (history.HasHeartDisease) chronic.Add("Cardiovascular Disease");
            if (history.HasAsthma) chronic.Add("Bronchial Asthma");
            execBuilder.Append($"Underlying co-morbidities noted: {string.Join(", ", chronic)}. ");
        }
        summary.ExecutiveSummary = execBuilder.ToString();

        // 2. HPI Narrative
        var hpiBuilder = new StringBuilder();
        hpiBuilder.Append($"Onset: {history.HpiOnset ?? "Not specified"}. ");
        hpiBuilder.Append($"Progression: {history.HpiProgression ?? "Stable"}. ");
        if (!string.IsNullOrWhiteSpace(history.HpiCharacter))
            hpiBuilder.Append($"Pain/Symptom character: {history.HpiCharacter}. ");
        if (!string.IsNullOrWhiteSpace(history.HpiRadiation))
            hpiBuilder.Append($"Radiation: {history.HpiRadiation}. ");
        if (!string.IsNullOrWhiteSpace(history.HpiAggravatingFactors))
            hpiBuilder.Append($"Aggravating factors: {history.HpiAggravatingFactors}. ");
        if (!string.IsNullOrWhiteSpace(history.HpiRelievingFactors))
            hpiBuilder.Append($"Relieving factors: {history.HpiRelievingFactors}. ");
        if (!string.IsNullOrWhiteSpace(history.PreviousTreatmentsTaken))
            hpiBuilder.Append($"Prior therapies: {history.PreviousTreatmentsTaken}.");
        summary.HpiNarrative = hpiBuilder.ToString();

        // 3. Past History Recap
        var pastBuilder = new StringBuilder();
        if (!string.IsNullOrWhiteSpace(history.OtherPastIllnesses))
            pastBuilder.Append($"Past Medical History: {history.OtherPastIllnesses}. ");
        if (!string.IsNullOrWhiteSpace(history.SurgicalHistoryNotes))
            pastBuilder.Append($"Surgical History: {history.SurgicalHistoryNotes}. ");
        if (!string.IsNullOrWhiteSpace(history.FamilyHereditaryDiseases))
            pastBuilder.Append($"Family Hereditary History: {history.FamilyHereditaryDiseases}.");
        summary.PastHistoryRecap = pastBuilder.Length > 0 ? pastBuilder.ToString() : "No significant past surgical or family history recorded.";

        // 4. Medications & Allergies (Safety First)
        var medAllergy = new StringBuilder();
        if (history.HasDrugAllergies)
        {
            medAllergy.Append($"⚠️ DRUG ALLERGIES DETECTED: {history.DrugAllergiesDetails}. ");
        }
        else
        {
            medAllergy.Append("No known drug allergies reported. ");
        }
        if (!string.IsNullOrWhiteSpace(history.FoodAllergiesDetails))
            medAllergy.Append($"Food sensitivities: {history.FoodAllergiesDetails}. ");
        if (!string.IsNullOrWhiteSpace(history.CurrentMedications))
            medAllergy.Append($"Current Medications: {history.CurrentMedications} (Adherence: {history.MedicationAdherence ?? "Reported"}).");
        summary.MedicationsAndAllergies = medAllergy.ToString();

        // 5. AYUSH Observations Summary
        if (ayushAssessment != null)
        {
            var ayushStr = new StringBuilder();
            ayushStr.Append($"Prakriti: {ayushAssessment.Prakriti ?? "To be confirmed"}; ");
            ayushStr.Append($"Vikriti: {ayushAssessment.Vikriti ?? "Under evaluation"}; ");
            ayushStr.Append($"Agni: {ayushAssessment.Agni ?? "N/A"}; ");
            ayushStr.Append($"Koshtha: {ayushAssessment.Koshtha ?? "N/A"}; ");
            ayushStr.Append($"Nadi: {ayushAssessment.NadiPariksha ?? "N/A"}; ");
            ayushStr.Append($"Jihva (Tongue): {ayushAssessment.JihvaPariksha ?? "N/A"}. ");
            if (!string.IsNullOrWhiteSpace(ayushAssessment.ChikitsaSutra))
                ayushStr.Append($"Proposed Chikitsa Sutra: {ayushAssessment.ChikitsaSutra}");
            summary.AyushObservationsSummary = ayushStr.ToString();
        }
        else
        {
            summary.AyushObservationsSummary = "Ayurvedic Ashtavidha/Dashavidha Pariksha pending clinical evaluation.";
        }

        // 6. Missing Information Detection
        var missing = new List<string>();
        if (string.IsNullOrWhiteSpace(history.CurrentMedications)) missing.Add("Current medication dosages");
        if (vitals == null) missing.Add("Recent baseline vital signs (BP, SpO2, Temperature)");
        if (string.IsNullOrWhiteSpace(history.ExerciseFrequency)) missing.Add("Physical activity & exercise habits");
        if (string.IsNullOrWhiteSpace(history.FamilyHereditaryDiseases)) missing.Add("Detailed family medical history");
        summary.MissingInformationFlags = missing.Any() ? string.Join(", ", missing) : "Clinical history is comprehensive.";

        // 7. Red Flags
        if (history.IsEmergencyFlagged)
        {
            summary.RedFlagsUrgentAttention = $"EMERGENCY FLAG ACTIVE: {history.EmergencyTriggerReason}. Priority triage required.";
        }
        else
        {
            summary.RedFlagsUrgentAttention = "No active emergency signs flagged during digital patient intake. Routine clinical OPD workflow maintained.";
        }

        // 8. Hindi translation preview
        summary.SummaryHindi = $"मुख्य शिकायत: {history.ChiefComplaint}। अवधि: {history.ComplaintDuration ?? "अनिदिष्ट"}। " +
            (history.HasDrugAllergies ? $"दवाओं से एलर्जी: {history.DrugAllergiesDetails}। " : "दवाओं से कोई ज्ञात एलर्जी नहीं। ") +
            (ayushAssessment != null ? $"प्रकृति: {ayushAssessment.Prakriti}। अग्नि: {ayushAssessment.Agni}।" : "");

        return Task.FromResult(summary);
    }
}
