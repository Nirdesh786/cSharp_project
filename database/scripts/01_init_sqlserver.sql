-- =========================================================================
-- MEDICASE - SQL SERVER INITIALIZATION SCRIPT (SIH26047 - Ministry of AYUSH)
-- Target: SQL Server 2019 / 2022 / Express / Azure SQL
-- =========================================================================

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'MediCaseDb')
BEGIN
    CREATE DATABASE MediCaseDb;
END
GO

USE MediCaseDb;
GO

-- Core Table: Hospitals
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Hospitals')
BEGIN
    CREATE TABLE Hospitals (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Name NVARCHAR(150) NOT NULL,
        RegistrationNumber NVARCHAR(50),
        Address NVARCHAR(250),
        City NVARCHAR(100),
        State NVARCHAR(50),
        ContactPhone NVARCHAR(20),
        ContactEmail NVARCHAR(100),
        IsAyushInstitute BIT DEFAULT 1,
        CreatedAt DATETIME2 DEFAULT SYSUTCDATETIME()
    );
END
GO

-- Departments
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Departments')
BEGIN
    CREATE TABLE Departments (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        HospitalId INT NOT NULL FOREIGN KEY REFERENCES Hospitals(Id) ON DELETE CASCADE,
        Name NVARCHAR(100) NOT NULL,
        Description NVARCHAR(250),
        IsAyushWing BIT DEFAULT 1
    );
END
GO

-- Patients
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'PatientProfiles')
BEGIN
    CREATE TABLE PatientProfiles (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId NVARCHAR(450) NULL,
        PatientRegistrationNumber NVARCHAR(50) NOT NULL UNIQUE,
        FullName NVARCHAR(100) NOT NULL,
        DateOfBirth DATE NOT NULL,
        Gender INT NOT NULL,
        BloodGroup INT NOT NULL,
        PhoneNumber NVARCHAR(20) NOT NULL,
        Email NVARCHAR(100),
        Address NVARCHAR(300),
        EmergencyContactName NVARCHAR(100),
        EmergencyContactPhone NVARCHAR(20),
        AbhaAddress NVARCHAR(50),
        AbhaNumber NVARCHAR(50),
        QrCodeBase64 NVARCHAR(MAX),
        PreferredLanguage NVARCHAR(50) DEFAULT 'English',
        HospitalId INT NOT NULL FOREIGN KEY REFERENCES Hospitals(Id),
        CreatedAt DATETIME2 DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_PatientProfiles_Phone ON PatientProfiles(PhoneNumber);
    CREATE INDEX IX_PatientProfiles_ABHA ON PatientProfiles(AbhaAddress);
END
GO
