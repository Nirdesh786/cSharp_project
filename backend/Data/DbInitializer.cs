using Microsoft.AspNetCore.Identity;
using MediCase.Web.Data;
using MediCase.Web.Models.Entities;
using MediCase.Web.Models.Enums;

namespace MediCase.Web.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(ApplicationDbContext context, UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager)
    {
        // 1. Ensure database is created
        await context.Database.EnsureCreatedAsync();

        // 2. Seed Roles
        string[] roles = [
            UserRoleType.SuperAdmin.ToString(),
            UserRoleType.HospitalAdmin.ToString(),
            UserRoleType.Doctor.ToString(),
            UserRoleType.Nurse.ToString(),
            UserRoleType.Receptionist.ToString(),
            UserRoleType.Pharmacist.ToString(),
            UserRoleType.Patient.ToString()
        ];

        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        // 3. Seed Hospital (Ministry of AYUSH - AIIA)
        var hospital = context.Hospitals.FirstOrDefault(h => h.Name == "All India Institute of Ayurveda (AIIA)");
        if (hospital == null)
        {
            hospital = new Hospital
            {
                Name = "All India Institute of Ayurveda (AIIA)",
                RegistrationNumber = "AYUSH-DL-2026-001",
                Address = "Gautampuri, Sarita Vihar, Mathura Road",
                City = "New Delhi",
                State = "Delhi",
                ContactPhone = "+91-11-29948488",
                ContactEmail = "contact@aiia.gov.in",
                IsAyushInstitute = true,
                CreatedAt = DateTime.UtcNow
            };
            context.Hospitals.Add(hospital);
            await context.SaveChangesAsync();

            // Add Departments
            var deptKayachikitsa = new Department
            {
                HospitalId = hospital.Id,
                Name = "Kayachikitsa (General Medicine)",
                Description = "Internal medicine and holistic multi-system treatments in Ayurveda",
                IsAyushWing = true
            };
            var deptPanchakarma = new Department
            {
                HospitalId = hospital.Id,
                Name = "Detoxification & Rejuvenation Therapy",
                Description = "Purificatory, cleansing and rejuvenating therapeutic procedures",
                IsAyushWing = true
            };
            var deptShalya = new Department
            {
                HospitalId = hospital.Id,
                Name = "Shalya Tantra (Surgery & Wound Care)",
                Description = "Ayurvedic surgical care and Kshara Sutra therapy",
                IsAyushWing = true
            };
            var deptAllopathy = new Department
            {
                HospitalId = hospital.Id,
                Name = "Integrative & Emergency Medicine",
                Description = "Acute triage, emergency monitoring, and modern diagnostic integration",
                IsAyushWing = false
            };

            context.Departments.AddRange(deptKayachikitsa, deptPanchakarma, deptShalya, deptAllopathy);
            await context.SaveChangesAsync();
        }

        // 4. Seed Standard Users
        var superAdminEmail = "superadmin@medicase.gov.in";
        var superAdmin = await userManager.FindByEmailAsync(superAdminEmail);
        if (superAdmin == null)
        {
            superAdmin = new ApplicationUser
            {
                UserName = superAdminEmail,
                Email = superAdminEmail,
                FullName = "Dr. Rajesh Sharma (Super Admin)",
                EmailConfirmed = true,
                RoleType = UserRoleType.SuperAdmin,
                HospitalId = hospital.Id
            };
            await userManager.CreateAsync(superAdmin, "Admin@123456");
            await userManager.AddToRoleAsync(superAdmin, UserRoleType.SuperAdmin.ToString());
        }

        // Doctor 1: Dr. Ananya Iyer (Ayurvedic Physician - Kayachikitsa)
        var doctorEmail = "doctor.ananya@medicase.gov.in";
        var doctorUser = await userManager.FindByEmailAsync(doctorEmail);
        if (doctorUser == null)
        {
            doctorUser = new ApplicationUser
            {
                UserName = doctorEmail,
                Email = doctorEmail,
                FullName = "Dr. Ananya Iyer, MD (Ayu)",
                EmailConfirmed = true,
                RoleType = UserRoleType.Doctor,
                HospitalId = hospital.Id
            };
            await userManager.CreateAsync(doctorUser, "Doctor@123456");
            await userManager.AddToRoleAsync(doctorUser, UserRoleType.Doctor.ToString());

            var kayaDept = context.Departments.First(d => d.HospitalId == hospital.Id && d.Name.Contains("Kayachikitsa"));
            var docProfile = new DoctorProfile
            {
                UserId = doctorUser.Id,
                DepartmentId = kayaDept.Id,
                MedicalRegistrationNumber = "CCIM-DL-49821",
                Specialization = "Kayachikitsa & Chronic Metabolic Disorders",
                Qualification = "BAMS, MD (Ayurveda - AIIA New Delhi)",
                IsAyurvedicPractitioner = true,
                IsAvailableToday = true
            };
            context.DoctorProfiles.Add(docProfile);
            await context.SaveChangesAsync();
        }

        // Nurse: Sunita Verma
        var nurseEmail = "nurse.sunita@medicase.gov.in";
        var nurseUser = await userManager.FindByEmailAsync(nurseEmail);
        if (nurseUser == null)
        {
            nurseUser = new ApplicationUser
            {
                UserName = nurseEmail,
                Email = nurseEmail,
                FullName = "Staff Nurse Sunita Verma",
                EmailConfirmed = true,
                RoleType = UserRoleType.Nurse,
                HospitalId = hospital.Id
            };
            await userManager.CreateAsync(nurseUser, "Nurse@123456");
            await userManager.AddToRoleAsync(nurseUser, UserRoleType.Nurse.ToString());
        }

        // Receptionist: Ramesh Kumar
        var recepEmail = "reception.ramesh@medicase.gov.in";
        var recepUser = await userManager.FindByEmailAsync(recepEmail);
        if (recepUser == null)
        {
            recepUser = new ApplicationUser
            {
                UserName = recepEmail,
                Email = recepEmail,
                FullName = "Ramesh Kumar (OPD Reception)",
                EmailConfirmed = true,
                RoleType = UserRoleType.Receptionist,
                HospitalId = hospital.Id
            };
            await userManager.CreateAsync(recepUser, "Recep@123456");
            await userManager.AddToRoleAsync(recepUser, UserRoleType.Receptionist.ToString());
        }

        // Pharmacist: Priya Sen
        var pharmEmail = "pharmacy.priya@medicase.gov.in";
        var pharmUser = await userManager.FindByEmailAsync(pharmEmail);
        if (pharmUser == null)
        {
            pharmUser = new ApplicationUser
            {
                UserName = pharmEmail,
                Email = pharmEmail,
                FullName = "Priya Sen, B.Pharm (Ayur)",
                EmailConfirmed = true,
                RoleType = UserRoleType.Pharmacist,
                HospitalId = hospital.Id
            };
            await userManager.CreateAsync(pharmUser, "Pharm@123456");
            await userManager.AddToRoleAsync(pharmUser, UserRoleType.Pharmacist.ToString());
        }

        // Patient: Rohit Patel (Fictional Demo Patient)
        var patientEmail = "patient.rohit@example.com";
        var patientUser = await userManager.FindByEmailAsync(patientEmail);
        if (patientUser == null)
        {
            patientUser = new ApplicationUser
            {
                UserName = patientEmail,
                Email = patientEmail,
                FullName = "Rohit Patel",
                EmailConfirmed = true,
                RoleType = UserRoleType.Patient,
                HospitalId = hospital.Id
            };
            await userManager.CreateAsync(patientUser, "Patient@123456");
            await userManager.AddToRoleAsync(patientUser, UserRoleType.Patient.ToString());

            var patientProfile = new PatientProfile
            {
                UserId = patientUser.Id,
                PatientRegistrationNumber = "MC-2026-0001",
                FullName = "Rohit Patel",
                DateOfBirth = new DateTime(1985, 6, 15),
                Gender = GenderType.Male,
                BloodGroup = BloodGroupType.BPositive,
                PhoneNumber = "+91-9876543210",
                Email = patientEmail,
                Address = "B-42, Defence Colony, New Delhi",
                EmergencyContactName = "Kavita Patel (Spouse)",
                EmergencyContactPhone = "+91-9876543211",
                AbhaAddress = "rohitpatel@sbx",
                AbhaNumber = "91-4455-8899-2233",
                PreferredLanguage = "Hindi",
                HospitalId = hospital.Id,
                CreatedAt = DateTime.UtcNow
            };
            context.PatientProfiles.Add(patientProfile);
            await context.SaveChangesAsync();

            // Seed Patient Consent
            context.PatientConsents.Add(new PatientConsent
            {
                PatientProfileId = patientProfile.Id,
                ConsentPurpose = "Digital Medical History, AI Summarization & ABDM Integration",
                Status = ConsentStatus.Granted,
                GrantedAt = DateTime.UtcNow,
                GrantedBy = "Rohit Patel (Self via OTP)"
            });

            // Seed Clinical History (Chief Complaint: Joint pain and indigestion)
            var history = new MedicalHistory
            {
                PatientProfileId = patientProfile.Id,
                ChiefComplaint = "Chronic lower back ache and bilateral knee joint stiffness for 6 months, accompanied by hyperacidity and poor appetite (Agnimandya)",
                ComplaintDuration = "6 months",
                ComplaintSeverity = "Moderate (6/10)",
                ComplaintLocation = "Lumbar spine and bilateral knees",
                AssociatedSymptoms = "Early morning stiffness for 30 minutes, bloated abdomen after dinner, interrupted sleep",
                HpiOnset = "Gradual onset following sedentary IT project work schedule",
                HpiProgression = "Symptoms worsen in cold climate and after eating heavy oily meals",
                HpiCharacter = "Dull aching pain with cracking sounds (crepitus) in knee joints",
                HpiRadiation = "Radiates down the posterior thigh occasionally",
                HpiAggravatingFactors = "Climbing stairs, sitting on low chairs, cold weather, curd at night",
                HpiRelievingFactors = "Hot water fomentation (Swedana) and warm mustard oil application",
                PreviousTreatmentsTaken = "Took Aceclofenac 100mg occasionally with temporary relief and mild gastric burning",
                HasDiabetes = false,
                HasHypertension = true,
                HasAsthma = false,
                HasHeartDisease = false,
                HasKidneyDisease = false,
                HasLiverDisease = false,
                OtherPastIllnesses = "Mild primary hypertension diagnosed 2 years ago, controlled with lifestyle",
                SurgicalHistoryNotes = "None. No previous surgeries or hospitalizations.",
                CurrentMedications = "Amlodipine 5mg OD (morning); Antacid gel as needed",
                MedicationAdherence = "Good adherence to antihypertensive",
                HasDrugAllergies = true,
                DrugAllergiesDetails = "Sulphonamides (caused skin urticaria in 2021)",
                FoodAllergiesDetails = "Mild lactose intolerance (cramps with whole buffalo milk)",
                FamilyHereditaryDiseases = "Mother had Osteoarthritis; Father had Type 2 Diabetes",
                DietType = "Vegetarian, irregular meal timings, prefers spicy foods",
                SleepPattern = "5-6 hours/night, disturbed sleep due to back discomfort",
                ExerciseFrequency = "Sedentary, walks 15 minutes twice a week",
                SmokingHabit = "Never smoked",
                AlcoholHabit = "Social drinker (occasional)",
                TobaccoUse = "No",
                OccupationLifestyle = "Senior Software Architect, 9+ hours screen time daily",
                RosGeneral = "Fatigue in the afternoon, feeling of heaviness (Gourava)",
                RosCardiovascular = "No palpitations, no chest tightness",
                RosRespiratory = "Clear chest, no breathlessness on exertion",
                RosGastrointestinal = "Frequent flatulence, constipated once every 3 days, coated tongue in morning",
                RosMusculoskeletal = "Joint tenderness on bilateral medial joint line of knee, restricted lumbar flexion",
                InputMethod = "GuidedForm",
                LanguageUsed = "English/Hindi Bilingual",
                IsEmergencyFlagged = false
            };
            context.MedicalHistories.Add(history);
            await context.SaveChangesAsync();

            // Seed Vitals by Nurse
            context.VitalSigns.Add(new VitalSigns
            {
                PatientProfileId = patientProfile.Id,
                RecordedAt = DateTime.UtcNow,
                RecordedBy = "Staff Nurse Sunita Verma",
                TemperatureFahrenheit = 98.4m,
                BloodPressureSystolic = 126,
                BloodPressureDiastolic = 82,
                PulseRateBpm = 74,
                RespiratoryRateBpm = 18,
                SpO2Percentage = 99,
                WeightKg = 76.5m,
                HeightCm = 175.0m,
                Bmi = 25.0m,
                BloodGlucoseMgDl = 96.0m
            });

            // Seed Ayurvedic Assessment (AIIA Standard)
            context.AyushAssessments.Add(new AyushAssessment
            {
                PatientProfileId = patientProfile.Id,
                AssessmentDate = DateTime.UtcNow,
                AssessedByDoctorId = doctorUser.Id,
                DarshanaNotes = "Patient walks with mild antalgic gait favoring right leg. Mild spinal stiffness noted during bending.",
                SparshanaNotes = "Local mild warmth and tenderness over bilateral patellar margins. Lumbar paraspinal muscle spasm.",
                PrashnaNotes = "Complains of sluggish digestion (Agnimandya), irregular bowel habits (Krura Koshtha), and increased pain during cold windy days.",
                NadiPariksha = "Vata-Kapha Pradhana (Manduka-Sarpagati)",
                MutraPariksha = "Prakruta (Pale yellow, normal clarity, no burning)",
                MalaPariksha = "Vibandha (hard, dry stools, once every 2 days, signs of Sama-Vata)",
                JihvaPariksha = "Sama (White coated posterior third of tongue, indicating Ama accumulation)",
                ShabdaPariksha = "Prakruta (Clear voice, no hoarseness)",
                SparshaPariksha = "Ruksha (Dry texture, cold extremities)",
                DrikPariksha = "Prakruta (Conjunctiva normal, sclera clear)",
                AkritiPariksha = "Madhyama (Medium built, slight abdominal adiposity)",
                Prakriti = "Vata-Pitta",
                Vikriti = "Vata-Kapha Prakopa with Ama lakshana",
                Sara = "Madhyama Asthi-Meda Sara",
                Samhanana = "Madhyama (Moderate compactness)",
                Pramana = "Normal proportions",
                Satmya = "Shadrasa Satmya (accustomed to spicy & fried food currently)",
                Sattva = "Madhyama Sattva (Cooperative, moderate stress resilience)",
                AharaShakti = "Avara (Low digestive fire - Mandagni)",
                VyayamaShakti = "Avara (Low physical stamina currently)",
                Vaya = "Madhyama (40 years)",
                Agni = "Mandagni / Vishamagni",
                Koshtha = "Krura Koshtha (tendency to constipation)",
                DoshaImbalance = "Vyana & Apana Vata aggravated, Shleshaka Kapha kshaya with Ama",
                DhatuInvolved = "Asthi, Majja, and Sandhi",
                SrotasInvolved = "Asthivaha, Annavaha, and Purishavaha Srotas",
                NidanaDetails = "Diwaswapna (daytime naps occasionally), Vishamashana (erratic meal times), sedentary desk work, Guru-Snigdha ahara",
                SampraptiGhataka = "Vata prakopa leading to dry joint spaces, Ama leading to stiffness and sluggish peristalsis",
                ChikitsaSutra = "Deepana-Pachana (Ama digestive therapy) followed by Snehana, Mridu Virechana, and Rasayana"
            });

            // Seed AI Clinical Summary (Draft ready for doctor approval)
            context.ClinicalSummaries.Add(new ClinicalSummary
            {
                MedicalHistoryId = history.Id,
                GeneratedAt = DateTime.UtcNow,
                GeneratorModel = "MediCase Rule-Engine & Clinical NLP",
                Status = SummaryStatus.Draft,
                ExecutiveSummary = "40-year-old male with a 6-month history of bilateral knee stiffness and lumbar back pain, accompanied by chronic indigestion (Mandagni) and coated tongue. Known hypertensive on Amlodipine 5mg. Sulphonamide allergy flagged.",
                HpiNarrative = "Patient reports progressive dull aching pain in knees and lower back, worse in morning and during cold weather, relieved by hot water fomentation. History of dyspepsia and bloating following heavy meals.",
                PastHistoryRecap = "Primary hypertension (2 years, controlled). No surgical interventions. Family history notable for maternal osteoarthritis and paternal T2D.",
                MedicationsAndAllergies = "Active: Amlodipine 5mg OD. CRITICAL ALLERGY: Sulphonamides (Skin rash/Urticaria). Diet: Lactose sensitive.",
                AyushObservationsSummary = "Prakriti: Vata-Pitta. Vikriti: Vata-Kapha aggravated with Ama. Agni: Mandagni. Koshtha: Krura. Tongue coated (Sama Jihva). Nadi indicates Vata-Kapha dominance.",
                MissingInformationFlags = "Recent serum uric acid and lipid panel missing. Recent spinal X-ray not uploaded.",
                RedFlagsUrgentAttention = "No emergency red flags detected. BP 126/82 mmHg stable. No neurological bowel/bladder deficits.",
                SummaryHindi = "40 वर्षीय पुरुष जो 6 महीने से दोनों घुटनों में अकड़न और कमर दर्द से पीड़ित हैं। भूख कम लगना और गैस बनना (अग्निमांद्य)। रक्तचाप नियंत्रित (एम्लोडिपिन 5 मिग्रा)। सल्फा दवाओं से एलर्जी।"
            });

            // Seed Consultation
            var consultation = new Consultation
            {
                PatientProfileId = patientProfile.Id,
                DoctorProfileId = 1, // Will be linked
                ConsultationDate = DateTime.UtcNow,
                SubjectiveNotes = "Patient confirms dull knee pain and morning stiffness. Notes that symptoms increase during night shifts and cold AC exposure.",
                ObjectiveNotes = "BP 126/82, Pulse 74. Bilateral knee joint crepitus (+), no gross swelling. Coated tongue.",
                AssessmentNotes = "Sandhigata Vata (Osteoarthritis early stage) with Agnimandya & Kati Graha.",
                PlanNotes = "1. Deepana-Pachana with Shunthi & Ajamoda. 2. Yogaraja Guggulu. 3. Janu Basti (Ksheerabala Taila) scheduled next week. 4. Lifestyle modifications: warm water sips, avoidance of curd at night.",
                IsFinalized = true,
                FinalizedAt = DateTime.UtcNow
            };
            context.Consultations.Add(consultation);
            await context.SaveChangesAsync();

            // Seed Prescription
            var rx = new Prescription
            {
                ConsultationId = consultation.Id,
                PrescriptionNumber = "RX-2026-0001",
                IssuedAt = DateTime.UtcNow,
                Diagnosis = "Sandhigata Vata (Knee Joint Degeneration) & Agnimandya",
                AdviceAndLifestyle = "Drink warm water through the day. Gentle 15-minute morning walk after joint warm-up. Avoid frozen foods and curd at night.",
                AyushPathyaApathya = "Pathya (Recommended): Old rice, barley, ginger, garlic, lukewarm milk with turmeric. Apathya (Avoid): Black gram, cold drinks, sour curd, heavy oily fast food.",
                NextFollowUpDate = DateTime.UtcNow.AddDays(14),
                IsDispensed = true
            };
            context.Prescriptions.Add(rx);
            await context.SaveChangesAsync();

            context.PrescriptionItems.AddRange(
                new PrescriptionItem
                {
                    PrescriptionId = rx.Id,
                    MedicineName = "Yogaraja Guggulu",
                    Strength = "500 mg",
                    DosageForm = "Vati (Tablet)",
                    Frequency = "1-0-1",
                    Duration = "14 days",
                    Instructions = "Take 2 tablets twice daily with lukewarm water after meals",
                    IsAyurvedicMedicine = true
                },
                new PrescriptionItem
                {
                    PrescriptionId = rx.Id,
                    MedicineName = "Panchakola Churna",
                    Strength = "3 gm",
                    DosageForm = "Churna (Powder)",
                    Frequency = "1-0-1",
                    Duration = "7 days",
                    Instructions = "Take half teaspoon before meals with warm water for Deepana-Pachana",
                    IsAyurvedicMedicine = true
                },
                new PrescriptionItem
                {
                    PrescriptionId = rx.Id,
                    MedicineName = "Mahanarayana Taila",
                    Strength = "100 ml",
                    DosageForm = "Taila (Medicated Oil)",
                    Frequency = "External Application",
                    Duration = "14 days",
                    Instructions = "Gentle local massage over knees and lower back followed by warm fomentation",
                    IsAyurvedicMedicine = true
                }
            );

            // Seed Pharmacy Medicines
            if (!context.PharmacyMedicines.Any())
            {
                context.PharmacyMedicines.AddRange(
                    new PharmacyMedicine
                    {
                        HospitalId = hospital.Id,
                        Name = "Yogaraja Guggulu",
                        GenericOrBotanicalName = "Classical Ayurvedic Formulation (Commiphora mukul)",
                        Category = "Classical Ayurvedic",
                        DosageForm = "Vati",
                        CurrentStockQuantity = 450,
                        ReorderLevel = 50,
                        UnitPrice = 4.5m
                    },
                    new PharmacyMedicine
                    {
                        HospitalId = hospital.Id,
                        Name = "Panchakola Churna",
                        GenericOrBotanicalName = "Pippali, Pippalimula, Chavya, Chitraka, Nagara",
                        Category = "Classical Ayurvedic",
                        DosageForm = "Churna",
                        CurrentStockQuantity = 120,
                        ReorderLevel = 25,
                        UnitPrice = 65.0m
                    },
                    new PharmacyMedicine
                    {
                        HospitalId = hospital.Id,
                        Name = "Mahanarayana Taila",
                        GenericOrBotanicalName = "Medicated Sesame Oil with Bilva, Ashwagandha, Bala",
                        Category = "Classical Ayurvedic",
                        DosageForm = "Taila",
                        CurrentStockQuantity = 85,
                        ReorderLevel = 20,
                        UnitPrice = 180.0m
                    },
                    new PharmacyMedicine
                    {
                        HospitalId = hospital.Id,
                        Name = "Ashwagandha Ghanavati",
                        GenericOrBotanicalName = "Withania somnifera Extract",
                        Category = "Ayurvedic Extract",
                        DosageForm = "Vati",
                        CurrentStockQuantity = 300,
                        ReorderLevel = 40,
                        UnitPrice = 5.0m
                    },
                    new PharmacyMedicine
                    {
                        HospitalId = hospital.Id,
                        Name = "Amlodipine Besylate",
                        GenericOrBotanicalName = "Amlodipine 5mg",
                        Category = "Allopathic Essential",
                        DosageForm = "Tablet",
                        CurrentStockQuantity = 600,
                        ReorderLevel = 100,
                        UnitPrice = 2.2m
                    }
                );
            }

            // Seed OPD Token
            var appt = new Appointment
            {
                PatientProfileId = patientProfile.Id,
                DoctorProfileId = 1,
                HospitalId = hospital.Id,
                AppointmentDateTime = DateTime.Today.AddHours(10),
                Status = AppointmentStatus.Completed,
                ReasonForVisit = "Follow-up for joint stiffness & digestion check",
                IsEmergency = false,
                CreatedAt = DateTime.UtcNow
            };
            context.Appointments.Add(appt);
            await context.SaveChangesAsync();

            context.OpdTokens.Add(new OpdToken
            {
                AppointmentId = appt.Id,
                HospitalId = hospital.Id,
                TokenNumber = "OPD-KAYA-001",
                Priority = QueuePriority.Normal,
                QueuePosition = 1,
                GeneratedAt = DateTime.Today.AddHours(8).AddMinutes(30),
                CalledAt = DateTime.Today.AddHours(9).AddMinutes(55),
                CompletedAt = DateTime.Today.AddHours(10).AddMinutes(20),
                IsServed = true
            });

            // Seed Audit Log
            context.AuditLogs.Add(new AuditLog
            {
                HospitalId = hospital.Id,
                UserId = doctorUser.Id,
                Action = "ConsultationCompleted",
                EntityName = "Consultation",
                EntityId = consultation.Id.ToString(),
                IpAddress = "127.0.0.1",
                Timestamp = DateTime.UtcNow,
                Details = "Dr. Ananya completed consultation and issued prescription RX-2026-0001."
            });

            await context.SaveChangesAsync();
        }
    }
}
