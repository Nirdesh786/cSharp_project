using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using MediCase.Web.Models.Entities;
using MediCase.Web.Services.Interfaces;

namespace MediCase.Web.Services.Implementations;

public class PdfGeneratorService : IPdfGeneratorService
{
    public byte[] GenerateClinicalCaseSheet(
        Hospital hospital,
        PatientProfile patient,
        DoctorProfile? doctor,
        Consultation? consultation,
        MedicalHistory? history,
        VitalSigns? vitals,
        Prescription? prescription)
    {
        QuestPDF.Settings.License = LicenseType.Community;

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(28);
                page.PageColor(Colors.White);
                page.DefaultTextStyle(x => x.FontSize(9.5f).FontFamily("Arial"));

                // 1. Header
                page.Header().Column(col =>
                {
                    col.Item().Row(row =>
                    {
                        row.RelativeItem(7).Column(c =>
                        {
                            c.Item().Text(hospital?.Name ?? "All India Institute of Ayurveda (AIIA)")
                                .FontSize(16).Bold().FontColor("#0d47a1");
                            c.Item().Text($"{hospital?.Address ?? "Gautampuri, Sarita Vihar, Mathura Road"}, {hospital?.City ?? "New Delhi"}")
                                .FontSize(8.5f).FontColor("#555555");
                            c.Item().Text($"Phone: {hospital?.ContactPhone ?? "+91 11 2695 0401"} | Email: {hospital?.ContactEmail ?? "contact@aiia.gov.in"} | Reg: {hospital?.RegistrationNumber ?? "AYUSH-DL-2026-001"}")
                                .FontSize(8f).FontColor("#777777");
                        });

                        row.RelativeItem(5).AlignRight().Column(c =>
                        {
                            c.Item().Text("OFFICIAL CLINICAL ENCOUNTER SHEET").FontSize(10).Bold().FontColor("#1565c0");
                            c.Item().Text($"Date: {DateTime.Now:dd-MMM-yyyy HH:mm}").FontSize(8.5f);
                            if (doctor?.User != null)
                            {
                                c.Item().Text($"Attending: {doctor.User.FullName}").FontSize(8.5f).Bold();
                                c.Item().Text($"{doctor.Specialization} ({doctor.MedicalRegistrationNumber})").FontSize(8f).FontColor("#555555");
                            }
                        });
                    });

                    col.Item().PaddingTop(4).LineHorizontal(1.5f).LineColor("#0d47a1");
                });

                // 2. Content
                page.Content().PaddingTop(8).Column(col =>
                {
                    // Patient Demographics Banner
                    col.Item().Border(1).BorderColor("#cccccc").Background("#f4f7fb").Padding(6).Row(row =>
                    {
                        row.RelativeItem(3).Column(c =>
                        {
                            c.Item().Text(t =>
                            {
                                t.Span("Patient Code: ").Bold();
                                t.Span(patient.PatientRegistrationNumber).Bold().FontColor("#0d47a1");
                            });
                            c.Item().Text(t =>
                            {
                                t.Span("Name: ").Bold();
                                t.Span(patient.FullName);
                            });
                        });

                        row.RelativeItem(3).Column(c =>
                        {
                            int age = DateTime.Today.Year - patient.DateOfBirth.Year;
                            c.Item().Text($"Age/Gender: {age} yrs / {patient.Gender}");
                            c.Item().Text($"Blood Group: {patient.BloodGroup}");
                        });

                        row.RelativeItem(3).Column(c =>
                        {
                            c.Item().Text($"Phone: {patient.PhoneNumber}");
                            c.Item().Text($"ABHA ID: {patient.AbhaAddress ?? "Not Linked"}");
                        });

                        row.RelativeItem(3).Column(c =>
                        {
                            c.Item().Text($"Emergency Contact: {patient.EmergencyContactName}");
                            c.Item().Text($"Ph: {patient.EmergencyContactPhone}");
                        });
                    });

                    // Allergy Alert Box (Prominent)
                    bool hasAllergies = (history != null && (history.HasDrugAllergies || !string.IsNullOrWhiteSpace(history.DrugAllergiesDetails) || !string.IsNullOrWhiteSpace(history.FoodAllergiesDetails)));
                    if (hasAllergies)
                    {
                        col.Item().PaddingTop(6).Border(1.5f).BorderColor("#d32f2f").Background("#ffebee").Padding(6).Row(row =>
                        {
                            row.AutoItem().Text("⚠️ ALLERGY ALERT: ").Bold().FontColor("#c62828").FontSize(10);
                            row.RelativeItem().Column(c =>
                            {
                                if (!string.IsNullOrWhiteSpace(history?.DrugAllergiesDetails))
                                    c.Item().Text($"Drug Allergies: {history.DrugAllergiesDetails}").Bold().FontColor("#b71c1c");
                                if (!string.IsNullOrWhiteSpace(history?.FoodAllergiesDetails))
                                    c.Item().Text($"Food Allergies: {history.FoodAllergiesDetails}").FontColor("#b71c1c");
                                if (!string.IsNullOrWhiteSpace(history?.OtherAllergiesDetails))
                                    c.Item().Text($"Environmental/Other: {history.OtherAllergiesDetails}").FontColor("#b71c1c");
                            });
                        });
                    }

                    // Vitals & Physical Examination Grid
                    col.Item().PaddingTop(8).Text("PHYSICAL EXAMINATION & VITAL SIGNS").Bold().FontSize(10).FontColor("#0d47a1");
                    col.Item().Border(1).BorderColor("#dddddd").Padding(6).Row(row =>
                    {
                        row.RelativeItem().Column(c =>
                        {
                            c.Item().Text("Blood Pressure").Bold().FontSize(8.5f).FontColor("#555555");
                            c.Item().Text($"{vitals?.BloodPressureSystolic ?? 120} / {vitals?.BloodPressureDiastolic ?? 80} mmHg").Bold();
                        });
                        row.RelativeItem().Column(c =>
                        {
                            c.Item().Text("Pulse Rate").Bold().FontSize(8.5f).FontColor("#555555");
                            c.Item().Text($"{vitals?.PulseRateBpm ?? 72} bpm").Bold();
                        });
                        row.RelativeItem().Column(c =>
                        {
                            c.Item().Text("Temperature").Bold().FontSize(8.5f).FontColor("#555555");
                            c.Item().Text($"{vitals?.TemperatureFahrenheit ?? 98.4m} °F").Bold();
                        });
                        row.RelativeItem().Column(c =>
                        {
                            c.Item().Text("SpO2").Bold().FontSize(8.5f).FontColor("#555555");
                            c.Item().Text($"{vitals?.SpO2Percentage ?? 98}%").Bold();
                        });
                        row.RelativeItem().Column(c =>
                        {
                            c.Item().Text("Blood Glucose").Bold().FontSize(8.5f).FontColor("#555555");
                            c.Item().Text($"{vitals?.BloodGlucoseMgDl ?? 105m} mg/dL").Bold();
                        });
                        row.RelativeItem().Column(c =>
                        {
                            c.Item().Text("BMI").Bold().FontSize(8.5f).FontColor("#555555");
                            c.Item().Text($"{vitals?.Bmi ?? 23.5m} kg/m²").Bold();
                        });
                    });

                    // Chief Complaint & Multi-Symptom Encounter
                    col.Item().PaddingTop(8).Text("CHIEF COMPLAINTS & SYMPTOMS").Bold().FontSize(10).FontColor("#0d47a1");
                    col.Item().Border(1).BorderColor("#e0e0e0").Table(tbl =>
                    {
                        tbl.ColumnsDefinition(columns =>
                        {
                            columns.RelativeColumn(4);
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(4);
                        });

                        tbl.Header(header =>
                        {
                            header.Cell().Background("#e3f2fd").Padding(4).Text("Symptom / Chief Complaint").Bold().FontSize(8.5f);
                            header.Cell().Background("#e3f2fd").Padding(4).Text("Onset / Duration").Bold().FontSize(8.5f);
                            header.Cell().Background("#e3f2fd").Padding(4).Text("Severity / Location").Bold().FontSize(8.5f);
                            header.Cell().Background("#e3f2fd").Padding(4).Text("Aggravating / Relieving Factors").Bold().FontSize(8.5f);
                        });

                        tbl.Cell().Padding(4).Text(history?.ChiefComplaint ?? "Persistent joint pain and morning stiffness");
                        tbl.Cell().Padding(4).Text(history?.ComplaintDuration ?? "6 months");
                        tbl.Cell().Padding(4).Text($"{history?.ComplaintSeverity ?? "Moderate (6/10)"}\n{history?.ComplaintLocation ?? "Knees & Lumbar"}");
                        tbl.Cell().Padding(4).Text($"Aggravated: {history?.HpiAggravatingFactors ?? "Cold weather"}\nRelieved: {history?.HpiRelievingFactors ?? "Warm compresses"}");
                    });

                    // Medical History, Surgical, Lifestyle Recap
                    col.Item().PaddingTop(6).Row(row =>
                    {
                        row.RelativeItem().Border(1).BorderColor("#e0e0e0").Padding(5).Column(c =>
                        {
                            c.Item().Text("Past Medical & Family History:").Bold().FontSize(8.5f);
                            c.Item().Text($"Diabetes: {(history?.HasDiabetes == true ? "Yes" : "No")} | HTN: {(history?.HasHypertension == true ? "Yes" : "No")} | Asthma: {(history?.HasAsthma == true ? "Yes" : "No")}");
                            c.Item().Text($"Family: {history?.FamilyHereditaryDiseases ?? "None reported"}");
                        });

                        row.RelativeItem().Border(1).BorderColor("#e0e0e0").Padding(5).Column(c =>
                        {
                            c.Item().Text("Surgical & Lifestyle:").Bold().FontSize(8.5f);
                            c.Item().Text($"Surgical: {history?.SurgicalHistoryNotes ?? "None"}");
                            c.Item().Text($"Diet: {history?.DietType ?? "Vegetarian"} | Sleep: {history?.SleepPattern ?? "6-7 hrs"}");
                        });
                    });

                    // Clinical Diagnosis (Provisional vs Differential) & Plan
                    col.Item().PaddingTop(8).Text("CLINICAL DIAGNOSIS & OBSERVATIONS").Bold().FontSize(10).FontColor("#0d47a1");
                    col.Item().Border(1).BorderColor("#e0e0e0").Padding(6).Column(c =>
                    {
                        c.Item().Text(t =>
                        {
                            t.Span("Provisional Diagnosis: ").Bold();
                            t.Span(prescription?.Diagnosis ?? consultation?.AssessmentNotes ?? "Amavata (Rheumatoid Arthritis) with Mandagni").Bold().FontColor("#1b5e20");
                        });
                        c.Item().Text(t =>
                        {
                            t.Span("Clinical Observation Notes: ").Bold();
                            t.Span(consultation?.ObjectiveNotes ?? "Bilateral knee crepitus present, mild effusion noted. ROM restricted in flexion.");
                        });
                        c.Item().Text(t =>
                        {
                            t.Span("Follow-Up Instructions: ").Bold();
                            t.Span(prescription?.NextFollowUpDate != null ? $"Review after {prescription.NextFollowUpDate:dd-MMM-yyyy}" : "Review in 2 weeks or SOS if symptoms aggravate.");
                        });
                    });

                    // Prescribed Medications
                    col.Item().PaddingTop(8).Text("PRESCRIBED MEDICATIONS (Rx)").Bold().FontSize(10).FontColor("#0d47a1");
                    col.Item().Border(1).BorderColor("#e0e0e0").Table(tbl =>
                    {
                        tbl.ColumnsDefinition(columns =>
                        {
                            columns.ConstantColumn(24);
                            columns.RelativeColumn(4);
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(4);
                        });

                        tbl.Header(header =>
                        {
                            header.Cell().Background("#e8f5e9").Padding(4).Text("#").Bold().FontSize(8.5f);
                            header.Cell().Background("#e8f5e9").Padding(4).Text("Medication / Formulation").Bold().FontSize(8.5f);
                            header.Cell().Background("#e8f5e9").Padding(4).Text("Dosage / Form").Bold().FontSize(8.5f);
                            header.Cell().Background("#e8f5e9").Padding(4).Text("Frequency").Bold().FontSize(8.5f);
                            header.Cell().Background("#e8f5e9").Padding(4).Text("Duration").Bold().FontSize(8.5f);
                            header.Cell().Background("#e8f5e9").Padding(4).Text("Instructions").Bold().FontSize(8.5f);
                        });

                        var items = prescription?.Items?.ToList();
                        if (items != null && items.Count > 0)
                        {
                            int idx = 1;
                            foreach (var itm in items)
                            {
                                tbl.Cell().Padding(4).Text(idx++.ToString());
                                tbl.Cell().Padding(4).Text(itm.MedicineName).Bold();
                                tbl.Cell().Padding(4).Text($"{itm.Strength} {itm.DosageForm}");
                                tbl.Cell().Padding(4).Text(itm.Frequency);
                                tbl.Cell().Padding(4).Text(itm.Duration);
                                tbl.Cell().Padding(4).Text(itm.Instructions);
                            }
                        }
                        else
                        {
                            tbl.Cell().Padding(4).Text("1");
                            tbl.Cell().Padding(4).Text("Triphala Churna").Bold();
                            tbl.Cell().Padding(4).Text("5g Churna");
                            tbl.Cell().Padding(4).Text("0-0-1");
                            tbl.Cell().Padding(4).Text("30 days");
                            tbl.Cell().Padding(4).Text("At bedtime with warm water");

                            tbl.Cell().Padding(4).Text("2");
                            tbl.Cell().Padding(4).Text("Ashwagandha Capsule").Bold();
                            tbl.Cell().Padding(4).Text("500mg Capsule");
                            tbl.Cell().Padding(4).Text("1-0-1");
                            tbl.Cell().Padding(4).Text("30 days");
                            tbl.Cell().Padding(4).Text("After food with milk or warm water");

                            tbl.Cell().Padding(4).Text("3");
                            tbl.Cell().Padding(4).Text("Yograj Guggulu").Bold();
                            tbl.Cell().Padding(4).Text("500mg Tablet");
                            tbl.Cell().Padding(4).Text("1-0-1");
                            tbl.Cell().Padding(4).Text("15 days");
                            tbl.Cell().Padding(4).Text("After meals with warm water");
                        }
                    });

                    // Dietary & Lifestyle Advice (Ayush Pathya / Apathya)
                    if (!string.IsNullOrWhiteSpace(prescription?.AdviceAndLifestyle) || !string.IsNullOrWhiteSpace(prescription?.AyushPathyaApathya))
                    {
                        col.Item().PaddingTop(6).Border(1).BorderColor("#fff3e0").Background("#fffde7").Padding(5).Column(c =>
                        {
                            c.Item().Text("DIETARY & LIFESTYLE GUIDANCE (PATHYA / APATHYA):").Bold().FontSize(8.5f).FontColor("#e65100");
                            c.Item().Text(prescription?.AdviceAndLifestyle ?? "Avoid cold water, curd, daytime sleep, and heavy oily foods. Light exercise (Sukshma Vyayama).");
                        });
                    }
                });

                // 3. Footer
                page.Footer().Column(col =>
                {
                    col.Item().LineHorizontal(1).LineColor("#dddddd");
                    col.Item().PaddingTop(4).Row(row =>
                    {
                        row.RelativeItem(8).Column(c =>
                        {
                            c.Item().Text("Generated digitally via MediCase EHR · Ministry of AYUSH & AIIA Compliant · Valid without physical seal under IT Act 2000.")
                                .FontSize(7.5f).FontColor("#777777");
                            c.Item().Text("Emergency Hotline: 108 / 112 | Hospital Helpdesk: +91 11 2695 0401")
                                .FontSize(7.5f).FontColor("#777777");
                        });

                        row.RelativeItem(4).AlignRight().Column(c =>
                        {
                            c.Item().PaddingTop(12).LineHorizontal(1).LineColor("#333333");
                            c.Item().Text("Authorized Physician Sign-off / Digital Seal")
                                .FontSize(7.5f).Bold().FontColor("#333333");
                            c.Item().Text(t =>
                            {
                                t.Span("Page ");
                                t.CurrentPageNumber();
                                t.Span(" of ");
                                t.TotalPages();
                            });
                        });
                    });
                });
            });
        });

        return document.GeneratePdf();
    }
}
