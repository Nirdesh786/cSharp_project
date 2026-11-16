using MediCase.Web.Models.Entities;
using MediCase.Web.Models.Enums;
using MediCase.Web.Services.Implementations;
using Xunit;

namespace MediCase.Tests;

public class ClinicalSummaryAndFhirTests
{
    private readonly ClinicalSummaryService _summaryService = new();
    private readonly FhirExportService _fhirService = new();

    [Fact]
    public async Task GenerateSummaryAsync_ShouldGenerateDraftWithAllergyWarnings()
    {
        var history = new MedicalHistory
        {
            Id = 1,
            ChiefComplaint = "Severe headache and light sensitivity",
            ComplaintDuration = "3 days",
            ComplaintSeverity = "Severe (8/10)",
            HasDrugAllergies = true,
            DrugAllergiesDetails = "Penicillin (causes facial swelling)"
        };

        var vitals = new VitalSigns
        {
            BloodPressureSystolic = 130,
            BloodPressureDiastolic = 85,
            SpO2Percentage = 98
        };

        var summary = await _summaryService.GenerateSummaryAsync(history, null, vitals);

        Assert.Equal(SummaryStatus.Draft, summary.Status);
        Assert.Contains("Severe headache", summary.ExecutiveSummary);
        Assert.Contains("PENICILLIN", summary.MedicationsAndAllergies.ToUpperInvariant());
        Assert.Contains("Penicillin", summary.MedicationsAndAllergies);
    }

    [Fact]
    public void ExportPatientBundleAsFhirJson_ShouldGenerateValidFhirR4Bundle()
    {
        var patient = new PatientProfile
        {
            Id = 101,
            PatientRegistrationNumber = "MC-2026-0001",
            FullName = "Rohit Patel",
            DateOfBirth = new DateTime(1985, 6, 15),
            Gender = GenderType.Male,
            PhoneNumber = "+91-9876543210",
            Email = "rohit@example.com",
            Address = "New Delhi",
            AbhaNumber = "91-4455-8899-2233"
        };

        var history = new MedicalHistory
        {
            Id = 5,
            ChiefComplaint = "Sandhigata Vata (Joint Pain)",
            RecordedAt = DateTime.UtcNow
        };

        var json = _fhirService.ExportPatientBundleAsFhirJson(patient, history, null, null, null);

        Assert.NotNull(json);
        Assert.Contains("\"resourceType\": \"Bundle\"", json);
        Assert.Contains("\"resourceType\": \"Patient\"", json);
        Assert.Contains("Rohit Patel", json);
        Assert.Contains("MC-2026-0001", json);
    }
}
