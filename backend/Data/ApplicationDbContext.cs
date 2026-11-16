using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using MediCase.Web.Models.Entities;

namespace MediCase.Web.Data;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) 
    : IdentityDbContext<ApplicationUser>(options)
{
    public DbSet<Hospital> Hospitals => Set<Hospital>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<DoctorProfile> DoctorProfiles => Set<DoctorProfile>();
    public DbSet<PatientProfile> PatientProfiles => Set<PatientProfile>();
    public DbSet<PatientConsent> PatientConsents => Set<PatientConsent>();
    public DbSet<MedicalHistory> MedicalHistories => Set<MedicalHistory>();
    public DbSet<VitalSigns> VitalSigns => Set<VitalSigns>();
    public DbSet<AyushAssessment> AyushAssessments => Set<AyushAssessment>();
    public DbSet<MedicalDocument> MedicalDocuments => Set<MedicalDocument>();
    public DbSet<ClinicalSummary> ClinicalSummaries => Set<ClinicalSummary>();
    public DbSet<Consultation> Consultations => Set<Consultation>();
    public DbSet<Prescription> Prescriptions => Set<Prescription>();
    public DbSet<PrescriptionItem> PrescriptionItems => Set<PrescriptionItem>();
    public DbSet<Appointment> Appointments => Set<Appointment>();
    public DbSet<OpdToken> OpdTokens => Set<OpdToken>();
    public DbSet<EmergencyAlert> EmergencyAlerts => Set<EmergencyAlert>();
    public DbSet<PharmacyMedicine> PharmacyMedicines => Set<PharmacyMedicine>();
    public DbSet<MedicineBatch> MedicineBatches => Set<MedicineBatch>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<InAppNotification> InAppNotifications => Set<InAppNotification>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Indexes for fast lookup
        builder.Entity<PatientProfile>()
            .HasIndex(p => p.PatientRegistrationNumber)
            .IsUnique();

        builder.Entity<PatientProfile>()
            .HasIndex(p => p.PhoneNumber);

        builder.Entity<PatientProfile>()
            .HasIndex(p => p.AbhaAddress);

        builder.Entity<Prescription>()
            .HasIndex(p => p.PrescriptionNumber)
            .IsUnique();

        builder.Entity<OpdToken>()
            .HasIndex(t => new { t.HospitalId, t.TokenNumber, t.GeneratedAt });

        // Restrict cascade delete where circular references could happen
        builder.Entity<Consultation>()
            .HasOne(c => c.PatientProfile)
            .WithMany(p => p.Consultations)
            .HasForeignKey(c => c.PatientProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Entity<Appointment>()
            .HasOne(a => a.PatientProfile)
            .WithMany(p => p.Appointments)
            .HasForeignKey(a => a.PatientProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Entity<MedicalDocument>()
            .HasOne(d => d.PatientProfile)
            .WithMany(p => p.Documents)
            .HasForeignKey(d => d.PatientProfileId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
