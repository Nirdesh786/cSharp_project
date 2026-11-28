import React, { useState } from 'react';
import axios from 'axios';
import VitalsBmiCalculator from './VitalsBmiCalculator';

export default function ClinicalEncounterModal({ patientId, patientName, patientCode, onSaved, onClose }) {
  // 1. Symptoms
  const [chiefComplaint, setChiefComplaint] = useState('Persistent joint stiffness and lower back ache');
  const [onset, setOnset] = useState('Gradual, worsening in morning');
  const [duration, setDuration] = useState('6 months');
  const [location, setLocation] = useState('Bilateral knees, lumbar spine');
  const [severity, setSeverity] = useState('Moderate (6/10)');
  const [aggravating, setAggravating] = useState('Cold climate, prolonged sitting');
  const [relieving, setRelieving] = useState('Warm fomentation, light mobilization');
  const [associated, setAssociated] = useState('Mild swelling, loss of appetite');

  // 2. Vitals
  const [vitalsData, setVitalsData] = useState({
    systolicBp: 120,
    diastolicBp: 80,
    pulseRate: 74,
    temperature: 98.4,
    respiratoryRate: 18,
    spO2: 98,
    bloodGlucose: 105,
    heightCm: 172,
    weightKg: 68
  });

  // 3. Allergies
  const [drugAllergies, setDrugAllergies] = useState('Sulphonamides');
  const [foodAllergies, setFoodAllergies] = useState('');
  const [environmentalAllergies, setEnvironmentalAllergies] = useState('');

  // 4. Background
  const [hasDiabetes, setHasDiabetes] = useState(false);
  const [hasHypertension, setHasHypertension] = useState(false);
  const [hasAsthma, setHasAsthma] = useState(false);
  const [hasHeartDisease, setHasHeartDisease] = useState(false);
  const [surgicalHistory, setSurgicalHistory] = useState('None');
  const [familyHistory, setFamilyHistory] = useState('Maternal Type 2 Diabetes');
  const [dietType, setDietType] = useState('Vegetarian');
  const [sleepPattern, setSleepPattern] = useState('6-7 hours, disturbed');

  // 5. Diagnosis & Plan
  const [provisionalDiagnosis, setProvisionalDiagnosis] = useState('Amavata (Rheumatoid Arthritis) with Mandagni');
  const [differentialDiagnosis, setDifferentialDiagnosis] = useState('Sandhivata (Osteoarthritis), Gouty Arthritis');
  const [clinicalObservations, setClinicalObservations] = useState('Crepitus noted in bilateral knees. Tenderness over lumbar L4-L5 facet joints. Agni is impaired.');
  const [followUpDate, setFollowUpDate] = useState('2026-12-15');
  const [lifestyleAdvice, setLifestyleAdvice] = useState('Avoid cold water, curd, daytime sleep, and heavy oily meals. Practice gentle Sukshma Vyayama.');
  const [dietaryAdvice, setDietaryAdvice] = useState('Pathya: Barley water, ginger tea, warm cooked meals. Apathya: Cold items, processed flour.');

  // 6. Prescriptions Builder
  const [medications, setMedications] = useState([
    { name: 'Triphala Churna', strength: '5g', form: 'Churna/Powder', frequency: '0-0-1', duration: '30 days', instructions: 'At bedtime with warm water', isAyurvedic: true },
    { name: 'Ashwagandha Capsule', strength: '500mg', form: 'Capsule', frequency: '1-0-1', duration: '30 days', instructions: 'After meals with milk/water', isAyurvedic: true },
    { name: 'Kaishore Guggulu', strength: '500mg', form: 'Tablet', frequency: '1-0-1', duration: '15 days', instructions: 'After meals with warm water', isAyurvedic: true }
  ]);

  const [newMed, setNewMed] = useState({ name: '', strength: '', form: 'Tablet', frequency: '1-0-1', duration: '7 days', instructions: 'After meals', isAyurvedic: true });
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(1);

  const addMedication = () => {
    if (!newMed.name) return;
    setMedications([...medications, { ...newMed }]);
    setNewMed({ name: '', strength: '', form: 'Tablet', frequency: '1-0-1', duration: '7 days', instructions: 'After meals', isAyurvedic: true });
  };

  const removeMedication = (idx) => {
    setMedications(medications.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const payload = {
        patientProfileId: patientId || 1,
        chiefComplaint,
        onset,
        duration,
        location,
        severity,
        aggravatingFactors: aggravating,
        relievingFactors: relieving,
        associatedSymptoms: associated,
        vitals: vitalsData,
        drugAllergies,
        foodAllergies,
        environmentalAllergies,
        hasDiabetes,
        hasHypertension,
        hasAsthma,
        hasHeartDisease,
        surgicalHistory,
        familyHistory,
        dietType,
        sleepPattern,
        provisionalDiagnosis,
        differentialDiagnosis,
        clinicalObservations,
        followUpDate: followUpDate ? new Date(followUpDate).toISOString() : null,
        lifestyleAdvice,
        dietaryAdvice,
        medications
      };

      await axios.post('/api/api/clinical/encounter', payload);
      alert('Clinical encounter finalized and saved! Official case sheet is ready for PDF export.');
      if (onSaved) onSaved();
      if (onClose) onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to save encounter.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card border-0 shadow-lg rounded-4 p-4 bg-white mb-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
        <div>
          <h5 className="fw-bold text-dark mb-0">
            <i className="bi bi-journal-medical text-primary me-2"></i>
            Full Clinical Case-Taking & Encounter Recorder
          </h5>
          <div className="text-muted small">
            Patient: <strong className="text-primary">{patientName || 'Rohit Patel'}</strong> ({patientCode || 'MC-2026-0001'})
          </div>
        </div>
        <div className="d-flex gap-2">
          {onClose && <button className="btn btn-outline-secondary btn-sm" onClick={onClose}><i className="bi bi-x-lg"></i></button>}
        </div>
      </div>

      {/* Allergies Highlight Banner */}
      {(drugAllergies || foodAllergies || environmentalAllergies) && (
        <div className="alert alert-danger d-flex align-items-center gap-2 py-2 mb-3">
          <i className="bi bi-shield-fill-exclamation fs-5"></i>
          <div>
            <strong>CRITICAL ALLERGY ALERT: </strong>
            {drugAllergies && <span className="me-2">Drug: <strong>{drugAllergies}</strong></span>}
            {foodAllergies && <span className="me-2">Food: <strong>{foodAllergies}</strong></span>}
            {environmentalAllergies && <span>Other: <strong>{environmentalAllergies}</strong></span>}
          </div>
        </div>
      )}

      {/* Stepper Tabs */}
      <div className="d-flex gap-2 mb-3">
        {[
          { num: 1, label: '1. Symptoms & HPI' },
          { num: 2, label: '2. Vitals & Physical' },
          { num: 3, label: '3. Medical Background' },
          { num: 4, label: '4. Diagnosis & Plan' },
          { num: 5, label: '5. Prescription Builder' },
        ].map(s => (
          <button 
            key={s.num} 
            className={`btn btn-sm rounded-pill px-3 fw-semibold ${step === s.num ? 'btn-primary' : 'btn-light border'}`}
            onClick={() => setStep(s.num)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* STEP 1: Symptoms & HPI */}
      {step === 1 && (
        <div>
          <h6 className="fw-bold text-primary mb-3">Dynamic Multi-Symptom Recorder (SOCRATES Framework)</h6>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Chief Complaint / Reason for Visit *</label>
            <textarea className="form-control" rows={2} value={chiefComplaint} onChange={e => setChiefComplaint(e.target.value)} />
          </div>
          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Onset</label>
              <input className="form-control form-control-sm" value={onset} onChange={e => setOnset(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Duration</label>
              <input className="form-control form-control-sm" value={duration} onChange={e => setDuration(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Severity / Score</label>
              <input className="form-control form-control-sm" value={severity} onChange={e => setSeverity(e.target.value)} />
            </div>
          </div>
          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Anatomical Location</label>
              <input className="form-control form-control-sm" value={location} onChange={e => setLocation(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Aggravating Factors</label>
              <input className="form-control form-control-sm" value={aggravating} onChange={e => setAggravating(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Relieving Factors</label>
              <input className="form-control form-control-sm" value={relieving} onChange={e => setRelieving(e.target.value)} />
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Associated Symptoms</label>
            <input className="form-control form-control-sm" value={associated} onChange={e => setAssociated(e.target.value)} />
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setStep(2)}>Next: Vitals & Examination →</button>
        </div>
      )}

      {/* STEP 2: Vitals & BMI */}
      {step === 2 && (
        <div>
          <VitalsBmiCalculator 
            patientId={patientId || 1} 
            onVitalsSaved={(v) => {
              setVitalsData({
                systolicBp: v.bloodPressureSystolic,
                diastolicBp: v.bloodPressureDiastolic,
                pulseRate: v.pulseRateBpm,
                temperature: v.temperatureFahrenheit,
                respiratoryRate: v.respiratoryRateBpm,
                spO2: v.spO2Percentage,
                bloodGlucose: v.bloodGlucoseMgDl,
                heightCm: v.heightCm,
                weightKg: v.weightKg
              });
            }} 
          />
          <div className="d-flex justify-content-between">
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setStep(1)}>← Back</button>
            <button className="btn btn-primary btn-sm" onClick={() => setStep(3)}>Next: Medical History →</button>
          </div>
        </div>
      )}

      {/* STEP 3: Background & Allergies */}
      {step === 3 && (
        <div>
          <h6 className="fw-bold text-primary mb-3">Medical Background, Surgical & Allergy Profile</h6>
          <div className="p-3 bg-light rounded-3 mb-3 border">
            <div className="fw-semibold small text-dark mb-2">Comorbidities (Past Medical History):</div>
            <div className="d-flex flex-wrap gap-4">
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id="cbDiabetes" checked={hasDiabetes} onChange={e => setHasDiabetes(e.target.checked)} />
                <label className="form-check-label small" htmlFor="cbDiabetes">Diabetes Mellitus</label>
              </div>
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id="cbHTN" checked={hasHypertension} onChange={e => setHasHypertension(e.target.checked)} />
                <label className="form-check-label small" htmlFor="cbHTN">Hypertension</label>
              </div>
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id="cbAsthma" checked={hasAsthma} onChange={e => setHasAsthma(e.target.checked)} />
                <label className="form-check-label small" htmlFor="cbAsthma">Asthma / COPD</label>
              </div>
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id="cbHeart" checked={hasHeartDisease} onChange={e => setHasHeartDisease(e.target.checked)} />
                <label className="form-check-label small" htmlFor="cbHeart">Ischemic Heart Disease</label>
              </div>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold text-danger">Drug Allergies (High Alert)</label>
              <input className="form-control form-control-sm" placeholder="e.g. Sulphonamides, Penicillin" value={drugAllergies} onChange={e => setDrugAllergies(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Food Allergies</label>
              <input className="form-control form-control-sm" placeholder="e.g. Peanuts, Gluten" value={foodAllergies} onChange={e => setFoodAllergies(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Environmental Allergies</label>
              <input className="form-control form-control-sm" placeholder="e.g. Pollen, Dust" value={environmentalAllergies} onChange={e => setEnvironmentalAllergies(e.target.value)} />
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Surgical History</label>
              <input className="form-control form-control-sm" value={surgicalHistory} onChange={e => setSurgicalHistory(e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Family Hereditary History</label>
              <input className="form-control form-control-sm" value={familyHistory} onChange={e => setFamilyHistory(e.target.value)} />
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Diet Type</label>
              <input className="form-control form-control-sm" value={dietType} onChange={e => setDietType(e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Sleep Pattern</label>
              <input className="form-control form-control-sm" value={sleepPattern} onChange={e => setSleepPattern(e.target.value)} />
            </div>
          </div>

          <div className="d-flex justify-content-between">
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setStep(2)}>← Back</button>
            <button className="btn btn-primary btn-sm" onClick={() => setStep(4)}>Next: Diagnosis & Observations →</button>
          </div>
        </div>
      )}

      {/* STEP 4: Diagnosis & Observations */}
      {step === 4 && (
        <div>
          <h6 className="fw-bold text-primary mb-3">Clinical Diagnosis, Examination Notes & Follow-Up</h6>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Provisional Diagnosis *</label>
              <input className="form-control form-control-sm fw-bold" value={provisionalDiagnosis} onChange={e => setProvisionalDiagnosis(e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Differential Diagnosis</label>
              <input className="form-control form-control-sm" value={differentialDiagnosis} onChange={e => setDifferentialDiagnosis(e.target.value)} />
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Clinical Examination / Observation Notes</label>
            <textarea className="form-control" rows={3} value={clinicalObservations} onChange={e => setClinicalObservations(e.target.value)} />
          </div>
          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Follow-Up Date Picker</label>
              <input type="date" className="form-control form-control-sm" value={followUpDate} onChange={e => setFollowUpDate(e.target.value)} />
            </div>
            <div className="col-md-8">
              <label className="form-label small fw-semibold">Lifestyle & Physical Advice</label>
              <input className="form-control form-control-sm" value={lifestyleAdvice} onChange={e => setLifestyleAdvice(e.target.value)} />
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Dietary Guidance (Pathya / Apathya)</label>
            <input className="form-control form-control-sm" value={dietaryAdvice} onChange={e => setDietaryAdvice(e.target.value)} />
          </div>
          <div className="d-flex justify-content-between">
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setStep(3)}>← Back</button>
            <button className="btn btn-primary btn-sm" onClick={() => setStep(5)}>Next: Prescription Builder →</button>
          </div>
        </div>
      )}

      {/* STEP 5: Prescription Builder */}
      {step === 5 && (
        <div>
          <h6 className="fw-bold text-primary mb-3">Built-In Prescription Builder (Rx)</h6>
          {/* Add Item form */}
          <div className="p-3 bg-light rounded-3 mb-3 border">
            <div className="fw-semibold small text-dark mb-2">Add Medication to Rx:</div>
            <div className="row g-2 mb-2">
              <div className="col-md-4">
                <input className="form-control form-control-sm" placeholder="Medication / Formulation Name" value={newMed.name} onChange={e => setNewMed({ ...newMed, name: e.target.value })} />
              </div>
              <div className="col-md-2">
                <input className="form-control form-control-sm" placeholder="Strength (500mg)" value={newMed.strength} onChange={e => setNewMed({ ...newMed, strength: e.target.value })} />
              </div>
              <div className="col-md-2">
                <select className="form-select form-select-sm" value={newMed.form} onChange={e => setNewMed({ ...newMed, form: e.target.value })}>
                  <option>Tablet</option>
                  <option>Capsule</option>
                  <option>Churna (Powder)</option>
                  <option>Syrup / Kwatha</option>
                  <option>Vati / Gutika</option>
                  <option>Ointment / Lepa</option>
                  <option>Taila (Oil)</option>
                </select>
              </div>
              <div className="col-md-2">
                <input className="form-control form-control-sm" placeholder="Freq (1-0-1)" value={newMed.frequency} onChange={e => setNewMed({ ...newMed, frequency: e.target.value })} />
              </div>
              <div className="col-md-2">
                <input className="form-control form-control-sm" placeholder="Duration" value={newMed.duration} onChange={e => setNewMed({ ...newMed, duration: e.target.value })} />
              </div>
            </div>
            <div className="row g-2 align-items-center">
              <div className="col-md-9">
                <input className="form-control form-control-sm" placeholder="Instructions (e.g. After meals with warm water)" value={newMed.instructions} onChange={e => setNewMed({ ...newMed, instructions: e.target.value })} />
              </div>
              <div className="col-md-3">
                <button type="button" className="btn btn-success btn-sm w-100 fw-bold" onClick={addMedication}>
                  <i className="bi bi-plus-lg me-1"></i>Add Medicine
                </button>
              </div>
            </div>
          </div>

          {/* Current Prescriptions Table */}
          <div className="table-responsive mb-3">
            <table className="table table-sm table-bordered align-middle small mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Medication</th>
                  <th>Strength & Form</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                  <th>Instructions</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {medications.map((m, idx) => (
                  <tr key={idx}>
                    <td>{idx + 1}</td>
                    <td className="fw-bold">{m.name}</td>
                    <td>{m.strength} {m.form}</td>
                    <td><span className="badge bg-secondary">{m.frequency}</span></td>
                    <td>{m.duration}</td>
                    <td>{m.instructions}</td>
                    <td>
                      <button className="btn btn-outline-danger btn-sm py-0" onClick={() => removeMedication(idx)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Action buttons */}
          <div className="d-flex justify-content-between">
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setStep(4)}>← Back</button>
            <button className="btn btn-success fw-bold px-4 shadow-sm" onClick={handleSubmit} disabled={saving}>
              {saving ? 'Finalizing Case Sheet...' : <><i className="bi bi-check-circle-fill me-1"></i>Finalize Encounter & Save</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
