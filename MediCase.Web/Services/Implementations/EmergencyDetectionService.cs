using System.Text.RegularExpressions;
using MediCase.Web.Services.Interfaces;

namespace MediCase.Web.Services.Implementations;

public class EmergencyDetectionService : IEmergencyDetectionService
{
    private static readonly (string Pattern, string Description)[] CriticalRedFlags =
    [
        ("chest pain|angina|crushing chest|heart attack|myocardial", "Severe chest pain: potential acute coronary syndrome / myocardial infarction."),
        ("breathless|shortness of breath|difficulty breathing|dyspnea|gasping|suffocat|wheez", "Sudden or severe respiratory distress: potential pulmonary or cardiac compromise."),
        ("unconscious|fainted|loss of consciousness|syncope|unresponsive|collapsed", "Loss of consciousness or altered mental status: immediate neurological or hemodynamic emergency."),
        ("stroke|facial droop|slurred speech|hemiparesis|one-sided weakness|paralysis", "Acute stroke warning signs: time-critical cerebrovascular event."),
        ("profuse bleed|severe bleed|haemorrhage|vomiting blood|hematemesis|coughing blood|hemoptysis", "Severe active hemorrhage: risk of hypovolemic shock."),
        ("anaphylaxis|swollen lips|swollen tongue|throat closing|severe allergic", "Severe systemic anaphylactic reaction."),
        ("seizure|convulsion|fitting|epileptic fit", "Active or recent status epilepticus / seizure episode.")
    ];

    public (bool IsEmergency, string? TriggerSymptom, string? Explanation) EvaluateSymptoms(
        string? chiefComplaint, string? hpi, string? ros, int? systolicBp, int? spo2)
    {
        // 1. Check Vital Signs First (Objective Safety Gate)
        if (spo2.HasValue && spo2.Value > 0 && spo2.Value < 90)
        {
            return (true, $"Critical Hypoxemia (SpO2 {spo2.Value}%)", 
                $"Oxygen saturation is {spo2.Value}%, which is dangerously below the safe threshold of 90%. Patient requires immediate oxygen therapy and clinical triage.");
        }

        if (systolicBp.HasValue && systolicBp.Value >= 190)
        {
            return (true, $"Hypertensive Crisis (Systolic BP {systolicBp.Value} mmHg)", 
                $"Severe acute hypertension observed (>190 mmHg). Immediate physician intervention is required to rule out acute end-organ damage.");
        }

        // 2. Scan Text for Critical Red Flags
        var combinedText = $"{chiefComplaint} {hpi} {ros}".ToLowerInvariant();

        foreach (var (pattern, explanation) in CriticalRedFlags)
        {
            var match = Regex.Match(combinedText, pattern, RegexOptions.IgnoreCase);
            if (match.Success)
            {
                return (true, match.Value, 
                    $"{explanation} Detected symptom keyword: '{match.Value}'. Immediate triage workflow initiated.");
            }
        }

        return (false, null, null);
    }
}
