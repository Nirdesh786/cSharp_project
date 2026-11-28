import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function OnlinePrescriptionBuilder({ selectedPatientId, onPrescriptionCreated }) {
  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState(selectedPatientId || 1);

  // Prescription Form
  const [diagnosis, setDiagnosis] = useState('Amavata (Rheumatoid Arthritis) & Deepana-Pachana Line');
  const [symptoms, setSymptoms] = useState('Morning stiffness, knee crepitus, impaired digestive fire (Mandagni)');
  const [doctorNotes, setDoctorNotes] = useState('Patient examined via digital OPD chamber. Advised mild warm oil massage followed by hot fomentation.');
  const [lifestyleAdvice, setLifestyleAdvice] = useState('Drink warm water infused with dry ginger. Avoid sleeping during daytime and cold drinks.');
  const [dietaryAdvice, setDietaryAdvice] = useState('Pathya: Light khichdi, barley water, mung soup. Apathya: Curd, heavy fried items, fermented food.');
  const [followUpDate, setFollowUpDate] = useState('2026-12-15');

  // Medicines List
  const [medicines, setMedicines] = useState([
    { name: 'Triphala Churna', strength: '5g', form: 'Churna/Powder', frequency: '0-0-1 (Bedtime)', duration: '30 days', instructions: 'With warm water before sleep', isAyurvedic: true },
    { name: 'Ashwagandha Capsule', strength: '500mg', form: 'Capsule', frequency: '1-0-1', duration: '30 days', instructions: 'After food with milk or warm water', isAyurvedic: true },
    { name: 'Kaishore Guggulu', strength: '500mg', form: 'Tablet', frequency: '1-0-1', duration: '15 days', instructions: 'After meals with lukewarm water', isAyurvedic: true }
  ]);

  const [newMed, setNewMed] = useState({
    name: '',
    strength: '',
    form: 'Tablet',
    frequency: '1-0-1',
    duration: '7 days',
    instructions: 'After meals with warm water',
    isAyurvedic: true
  });

  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const res = await axios.get('/api/api/doctor/all-patients');
      setPatients(res.data || []);
      if (!patientId && res.data?.length > 0) {
        setPatientId(res.data[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const addMedicine = () => {
    if (!newMed.name.trim()) return;
    setMedicines([...medicines, { ...newMed }]);
    setNewMed({
      name: '',
      strength: '',
      form: 'Tablet',
      frequency: '1-0-1',
      duration: '7 days',
      instructions: 'After meals with warm water',
      isAyurvedic: true
    });
  };

  const removeMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!patientId) {
      setError('Please select a patient.');
      return;
    }
    setSaving(true);
    setError('');
    setResult(null);

    try {
      const payload = {
        patientProfileId: parseInt(patientId),
        diagnosis,
        symptoms,
        doctorNotes,
        lifestyleAdvice,
        dietaryAdvice,
        followUpDate: followUpDate ? new Date(followUpDate).toISOString() : null,
        medicines
      };

      const res = await axios.post('/api/api/doctor/create-online-prescription', payload);
      setResult(res.data);
      if (onPrescriptionCreated) onPrescriptionCreated(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to create online prescription.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 className="fw-bold text-dark mb-0">
            <i className="bi bi-capsule-pill text-primary me-2"></i>
            Doctor Desk: Online Digital Prescription Generator (Rx)
          </h5>
          <div className="text-muted small">Generate an official digitally signed e-prescription with instant printable hospital case sheet PDF</div>
        </div>
        <span className="badge bg-primary-subtle text-primary p-2 px-3 rounded-pill fw-semibold">
          <i className="bi bi-patch-check me-1"></i>Official Electronic Rx
        </span>
      </div>

      {result && (
        <div className="alert alert-success d-flex align-items-center justify-content-between p-3 rounded-3 mb-3">
          <div>
            <div className="fw-bold fs-6">✓ Online Digital Prescription Generated!</div>
            <div className="small">Prescription No: <strong className="text-primary">{result.prescriptionNumber}</strong></div>
          </div>
          <div className="d-flex gap-2">
            <a 
              href={result.pdfUrl} 
              target="_blank" 
              rel="noreferrer" 
              className="btn btn-sm btn-danger fw-bold"
            >
              <i className="bi bi-file-earmark-pdf-fill me-1"></i>Open Official PDF
            </a>
            <button className="btn btn-sm btn-outline-secondary" onClick={() => setResult(null)}>Create Another</button>
          </div>
        </div>
      )}

      {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}

      <form onSubmit={handleGenerate}>
        {/* Patient Selection & Follow-up */}
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Select Patient *</label>
            <select className="form-select" value={patientId} onChange={e => setPatientId(e.target.value)}>
              {patients.map(p => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.patientRegistrationNumber}) - {p.gender}, {p.age} yrs [Blood: {p.bloodGroup}]
                </option>
              ))}
              {patients.length === 0 && <option value="1">Rohit Patel (MC-2026-0001)</option>}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Follow-Up Review Date</label>
            <input type="date" className="form-control" value={followUpDate} onChange={e => setFollowUpDate(e.target.value)} />
          </div>
          <div className="col-md-3 d-flex align-items-end">
            <div className="p-2 border rounded bg-light w-100 text-center small">
              <span className="text-success fw-bold"><i className="bi bi-shield-check me-1"></i>E-Prescription Verified</span>
            </div>
          </div>
        </div>

        {/* Clinical Diagnosis & Symptoms */}
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Clinical / Ayurvedic Diagnosis *</label>
            <input className="form-control" value={diagnosis} onChange={e => setDiagnosis(e.target.value)} placeholder="e.g. Amavata, Sandhivata..." required />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Presenting Symptoms / Chief Concerns</label>
            <input className="form-control" value={symptoms} onChange={e => setSymptoms(e.target.value)} placeholder="e.g. Joint pain, morning stiffness..." />
          </div>
        </div>

        {/* Medicines List Table */}
        <div className="p-3 bg-light rounded-3 mb-3 border">
          <div className="fw-semibold small text-dark mb-2">Prescribed Formulations & Medicines (Rx):</div>

          {/* Add Medicine Mini-Form */}
          <div className="row g-2 mb-3">
            <div className="col-md-3">
              <input className="form-control form-control-sm" placeholder="Medicine / Drug Name" value={newMed.name} onChange={e => setNewMed({ ...newMed, name: e.target.value })} />
            </div>
            <div className="col-md-2">
              <input className="form-control form-control-sm" placeholder="Strength (500mg/5ml)" value={newMed.strength} onChange={e => setNewMed({ ...newMed, strength: e.target.value })} />
            </div>
            <div className="col-md-2">
              <select className="form-select form-select-sm" value={newMed.form} onChange={e => setNewMed({ ...newMed, form: e.target.value })}>
                <option>Tablet</option>
                <option>Capsule</option>
                <option>Churna (Powder)</option>
                <option>Kwatha (Decoction)</option>
                <option>Syrup</option>
                <option>Vati / Gutika</option>
                <option>Taila / Oil</option>
              </select>
            </div>
            <div className="col-md-2">
              <input className="form-control form-control-sm" placeholder="Frequency (1-0-1)" value={newMed.frequency} onChange={e => setNewMed({ ...newMed, frequency: e.target.value })} />
            </div>
            <div className="col-md-2">
              <input className="form-control form-control-sm" placeholder="Duration (15 days)" value={newMed.duration} onChange={e => setNewMed({ ...newMed, duration: e.target.value })} />
            </div>
            <div className="col-md-1">
              <button type="button" className="btn btn-primary btn-sm w-100 fw-bold" onClick={addMedicine}>
                <i className="bi bi-plus-lg"></i>
              </button>
            </div>
            <div className="col-md-12 mt-1">
              <input className="form-control form-control-sm" placeholder="Instructions (e.g. After meals with warm water / milk)" value={newMed.instructions} onChange={e => setNewMed({ ...newMed, instructions: e.target.value })} />
            </div>
          </div>

          {/* Table */}
          <div className="table-responsive">
            <table className="table table-sm table-bordered align-middle small mb-0 bg-white">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Medicine</th>
                  <th>Dosage & Form</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                  <th>Instructions</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {medicines.map((m, idx) => (
                  <tr key={idx}>
                    <td>{idx + 1}</td>
                    <td className="fw-bold">{m.name}</td>
                    <td>{m.strength} {m.form}</td>
                    <td><span className="badge bg-secondary">{m.frequency}</span></td>
                    <td>{m.duration}</td>
                    <td>{m.instructions}</td>
                    <td>
                      <button type="button" className="btn btn-outline-danger btn-sm py-0" onClick={() => removeMedicine(idx)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dietary & Lifestyle Guidance */}
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Dietary Guidance (Pathya / Apathya)</label>
            <textarea className="form-control form-control-sm" rows={2} value={dietaryAdvice} onChange={e => setDietaryAdvice(e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Lifestyle, Exercise & Rest Advice</label>
            <textarea className="form-control form-control-sm" rows={2} value={lifestyleAdvice} onChange={e => setLifestyleAdvice(e.target.value)} />
          </div>
        </div>

        {/* Clinical Observations */}
        <div className="mb-4">
          <label className="form-label small fw-semibold">Doctor Clinical Notes / Observation</label>
          <input className="form-control form-control-sm" value={doctorNotes} onChange={e => setDoctorNotes(e.target.value)} />
        </div>

        <button type="submit" className="btn btn-primary fw-bold px-4 py-2 shadow-sm" disabled={saving}>
          {saving ? 'Generating Online Prescription...' : <><i className="bi bi-check2-circle me-2"></i>Sign & Issue Digital Prescription</>}
        </button>
      </form>
    </div>
  );
}
