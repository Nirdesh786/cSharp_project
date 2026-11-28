import React, { useState } from 'react';
import axios from 'axios';

export default function DoctorRegisterPatientModal({ onPatientCreated }) {
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState('Male');
  const [dateOfBirth, setDateOfBirth] = useState('1990-01-01');
  const [bloodGroup, setBloodGroup] = useState('BPositive');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('New Delhi');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [abhaAddress, setAbhaAddress] = useState('');
  const [initialComplaint, setInitialComplaint] = useState('');
  const [drugAllergies, setDrugAllergies] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);

  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter patient full name');
      return;
    }
    setSaving(true);
    setError('');
    setResult(null);

    try {
      const payload = {
        fullName,
        gender,
        dateOfBirth,
        bloodGroup,
        phone,
        email,
        address,
        city,
        emergencyContactName,
        emergencyContactPhone,
        abhaAddress,
        initialComplaint,
        drugAllergies,
        isEmergency
      };

      const res = await axios.post('/api/api/doctor/register-patient', payload);
      setResult(res.data);
      if (onPatientCreated) onPatientCreated(res.data);

      // Reset form
      setFullName('');
      setPhone('');
      setEmail('');
      setInitialComplaint('');
      setDrugAllergies('');
      setIsEmergency(false);
    } catch (err) {
      console.error(err);
      setError('Failed to register patient. Please check the values.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 className="fw-bold text-dark mb-0">
            <i className="bi bi-person-plus-fill text-success me-2"></i>
            Doctor Desk: Direct Patient Intake & Registration
          </h5>
          <div className="text-muted small">Instantly register a walk-in patient, generate unique MRN, and allocate an OPD queue token</div>
        </div>
        <span className="badge bg-success-subtle text-success p-2 px-3 rounded-pill fw-semibold">
          <i className="bi bi-check2-circle me-1"></i>AIIA OPD Registration
        </span>
      </div>

      {result && (
        <div className="alert alert-success d-flex align-items-center justify-content-between p-3 rounded-3 mb-3">
          <div>
            <div className="fw-bold fs-6">✓ Patient Registered Successfully!</div>
            <div className="small">
              Name: <strong>{result.fullName}</strong> | MRN: <strong className="text-primary">{result.patientRegistrationNumber}</strong> | OPD Token: <span className="badge bg-dark ms-1">{result.tokenNumber}</span>
            </div>
          </div>
          <button className="btn btn-sm btn-outline-success" onClick={() => setResult(null)}>Register Another</button>
        </div>
      )}

      {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="row g-3 mb-3">
          <div className="col-md-5">
            <label className="form-label small fw-semibold">Patient Full Name *</label>
            <input className="form-control" placeholder="e.g. Ramesh Chandra Sharma" value={fullName} onChange={e => setFullName(e.target.value)} required />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Date of Birth</label>
            <input type="date" className="form-control" value={dateOfBirth} onChange={e => setDateOfBirth(e.target.value)} />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Gender</label>
            <select className="form-select" value={gender} onChange={e => setGender(e.target.value)}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Blood Group</label>
            <select className="form-select" value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}>
              <option value="APositive">A+</option>
              <option value="ANegative">A-</option>
              <option value="BPositive">B+</option>
              <option value="BNegative">B-</option>
              <option value="ABPositive">AB+</option>
              <option value="ABNegative">AB-</option>
              <option value="OPositive">O+</option>
              <option value="ONegative">O-</option>
              <option value="Unknown">Unknown</option>
            </select>
          </div>
        </div>

        <div className="row g-3 mb-3">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Phone Number</label>
            <input className="form-control form-control-sm" placeholder="+91-9876543210" value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Email Address (Optional)</label>
            <input type="email" className="form-control form-control-sm" placeholder="patient@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">ABHA Address / ID</label>
            <input className="form-control form-control-sm" placeholder="user@abdm" value={abhaAddress} onChange={e => setAbhaAddress(e.target.value)} />
          </div>
        </div>

        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Residential Address</label>
            <input className="form-control form-control-sm" placeholder="Street / House No" value={address} onChange={e => setAddress(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">City</label>
            <input className="form-control form-control-sm" value={city} onChange={e => setCity(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Emergency Contact Phone</label>
            <input className="form-control form-control-sm" placeholder="+91-XXXXXXXXXX" value={emergencyContactPhone} onChange={e => setEmergencyContactPhone(e.target.value)} />
          </div>
        </div>

        {/* Clinical Notes on Registration */}
        <div className="p-3 bg-light rounded-3 mb-3 border">
          <div className="fw-semibold small text-dark mb-2">Immediate Clinical Presentation & Safety Checks:</div>
          <div className="row g-3">
            <div className="col-md-7">
              <label className="form-label small fw-semibold">Presenting Chief Complaint</label>
              <textarea className="form-control form-control-sm" rows={2} placeholder="e.g. Acute exacerbation of lower back pain, knee swelling..." value={initialComplaint} onChange={e => setInitialComplaint(e.target.value)} />
            </div>
            <div className="col-md-5">
              <label className="form-label small fw-semibold text-danger">Known Drug / Food Allergies</label>
              <textarea className="form-control form-control-sm" rows={2} placeholder="e.g. Penicillin, Sulpha drugs (leave blank if none)" value={drugAllergies} onChange={e => setDrugAllergies(e.target.value)} />
            </div>
          </div>
          <div className="mt-2 form-check">
            <input className="form-check-input" type="checkbox" id="emergencyFlag" checked={isEmergency} onChange={e => setIsEmergency(e.target.checked)} />
            <label className="form-check-label small fw-bold text-danger" htmlFor="emergencyFlag">
              Flag as Priority / Emergency Queue Token (Bypass waiting line)
            </label>
          </div>
        </div>

        <button type="submit" className="btn btn-success fw-bold px-4 py-2 shadow-sm" disabled={saving}>
          {saving ? 'Creating Patient Record...' : <><i className="bi bi-person-check-fill me-2"></i>Register Patient & Issue Token</>}
        </button>
      </form>
    </div>
  );
}
