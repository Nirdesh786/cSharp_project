using MediCase.Web.Models.Entities;

namespace MediCase.Web.Services.Interfaces;

public interface IEmergencyDetectionService
{
    (bool IsEmergency, string? TriggerSymptom, string? Explanation) EvaluateSymptoms(string? chiefComplaint, string? hpi, string? ros, int? systolicBp, int? spo2);
}

public interface IClinicalSummaryService
{
    Task<ClinicalSummary> GenerateSummaryAsync(MedicalHistory history, AyushAssessment? ayushAssessment, VitalSigns? vitals);
}

public interface IQrCodeService
{
    string GeneratePatientQrCode(string registrationNumber, string fullName, string abhaAddress);
}

public interface IFhirExportService
{
    string ExportPatientBundleAsFhirJson(PatientProfile patient, MedicalHistory? history, AyushAssessment? ayush, Consultation? consultation, Prescription? prescription);
}

public interface IOcrExtractionService
{
    Task<(string RawText, string? Diagnoses, string? Medicines, string? LabResults)> ProcessDocumentAsync(string filePath, string contentType);
}
