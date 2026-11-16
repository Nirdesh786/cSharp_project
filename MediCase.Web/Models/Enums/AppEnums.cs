namespace MediCase.Web.Models.Enums;

public enum UserRoleType
{
    SuperAdmin,
    HospitalAdmin,
    Doctor,
    Nurse,
    Receptionist,
    Pharmacist,
    Patient
}

public enum GenderType
{
    Male,
    Female,
    Other,
    PreferNotToSay
}

public enum BloodGroupType
{
    Unknown,
    APositive,
    ANegative,
    BPositive,
    BNegative,
    ABPositive,
    ABNegative,
    OPositive,
    ONegative
}

public enum AppointmentStatus
{
    Scheduled,
    CheckedIn,
    InConsultation,
    Completed,
    Cancelled,
    NoShow
}

public enum QueuePriority
{
    Normal = 0,
    SeniorCitizen = 1,
    Child = 2,
    Urgent = 3,
    Emergency = 4
}

public enum DocumentType
{
    Prescription,
    LabReport,
    DischargeSummary,
    RadiologyReport,
    PreviousMedicalRecord,
    Other
}

public enum VerificationStatus
{
    Pending,
    Verified,
    Rejected
}

public enum SummaryStatus
{
    Draft,
    DoctorApproved,
    Rejected
}

public enum ConsentStatus
{
    Granted,
    Revoked,
    Pending
}
