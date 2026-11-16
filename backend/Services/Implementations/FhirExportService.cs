using System.Text.Json;
using MediCase.Web.Models.Entities;
using MediCase.Web.Services.Interfaces;

namespace MediCase.Web.Services.Implementations;

public class FhirExportService : IFhirExportService
{
    public string ExportPatientBundleAsFhirJson(PatientProfile patient, MedicalHistory? history, AyushAssessment? ayush, Consultation? consultation, Prescription? prescription)
    {
        var fhirBundle = new
        {
            resourceType = "Bundle",
            id = $"bundle-medicase-{patient.PatientRegistrationNumber.ToLowerInvariant()}",
            type = "document",
            timestamp = DateTime.UtcNow.ToString("o"),
            entry = new List<object>
            {
                new
                {
                    fullUrl = $"urn:uuid:patient-{patient.Id}",
                    resource = new
                    {
                        resourceType = "Patient",
                        id = patient.Id.ToString(),
                        identifier = new[]
                        {
                            new { system = "https://medicase.gov.in/mrn", value = patient.PatientRegistrationNumber },
                            new { system = "https://healthid.ndhm.gov.in", value = patient.AbhaNumber ?? "N/A" }
                        },
                        name = new[]
                        {
                            new { text = patient.FullName }
                        },
                        gender = patient.Gender.ToString().ToLowerInvariant(),
                        birthDate = patient.DateOfBirth.ToString("yyyy-MM-dd"),
                        telecom = new[]
                        {
                            new { system = "phone", value = patient.PhoneNumber },
                            new { system = "email", value = patient.Email }
                        },
                        address = new[]
                        {
                            new { line = new[] { patient.Address }, city = "New Delhi", country = "IND" }
                        }
                    }
                }
            }
        };

        // Add Condition if Chief Complaint is available
        if (history != null && !string.IsNullOrWhiteSpace(history.ChiefComplaint))
        {
            fhirBundle.entry.Add(new
            {
                fullUrl = $"urn:uuid:condition-{history.Id}",
                resource = new
                {
                    resourceType = "Condition",
                    id = history.Id.ToString(),
                    clinicalStatus = new { coding = new[] { new { system = "http://terminology.hl7.org/CodeSystem/condition-clinical", code = "active" } } },
                    subject = new { reference = $"urn:uuid:patient-{patient.Id}", display = patient.FullName },
                    code = new { text = history.ChiefComplaint },
                    onsetDateTime = history.RecordedAt.ToString("o")
                }
            });
        }

        // Add AYUSH Observation if present
        if (ayush != null)
        {
            fhirBundle.entry.Add(new
            {
                fullUrl = $"urn:uuid:ayush-obs-{ayush.Id}",
                resource = new
                {
                    resourceType = "Observation",
                    id = ayush.Id.ToString(),
                    status = "final",
                    category = new[]
                    {
                        new { coding = new[] { new { system = "https://ayush.gov.in/codes", code = "ayurvedic-pariksha", display = "AYUSH Clinical Examination" } } }
                    },
                    code = new { text = "Ashtavidha & Dashavidha Pariksha" },
                    subject = new { reference = $"urn:uuid:patient-{patient.Id}" },
                    valueString = $"Prakriti: {ayush.Prakriti}; Vikriti: {ayush.Vikriti}; Agni: {ayush.Agni}; Nadi: {ayush.NadiPariksha}"
                }
            });
        }

        // Add MedicationStatement if Prescription exists
        if (prescription != null && prescription.Items.Any())
        {
            foreach (var item in prescription.Items)
            {
                fhirBundle.entry.Add(new
                {
                    fullUrl = $"urn:uuid:medication-{item.Id}",
                    resource = new
                    {
                        resourceType = "MedicationRequest",
                        id = item.Id.ToString(),
                        status = "active",
                        intent = "order",
                        medicationCodeableConcept = new { text = $"{item.MedicineName} ({item.Strength}) - {item.DosageForm}" },
                        subject = new { reference = $"urn:uuid:patient-{patient.Id}" },
                        authoredOn = prescription.IssuedAt.ToString("o"),
                        dosageInstruction = new[]
                        {
                            new { text = $"{item.Frequency} for {item.Duration} - {item.Instructions}" }
                        }
                    }
                });
            }
        }

        return JsonSerializer.Serialize(fhirBundle, new JsonSerializerOptions { WriteIndented = true });
    }
}
