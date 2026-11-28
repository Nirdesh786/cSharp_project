import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function VitalsBmiCalculator({ patientId, onVitalsSaved }) {
  const [systolic, setSystolic] = useState('120');
  const [diastolic, setDiastolic] = useState('80');
  const [pulse, setPulse] = useState('72');
  const [temperature, setTemperature] = useState('98.4');
  const [tempUnit, setTempUnit] = useState('F');
  const [respRate, setRespRate] = useState('18');
  const [spo2, setSpo2] = useState('98');
  const [glucose, setGlucose] = useState('105');
  const [heightCm, setHeightCm] = useState('172');
  const [weightKg, setWeightKg] = useState('68');

  // BMI calculated state
  const [bmi, setBmi] = useState(null);
  const [category, setCategory] = useState('');
  const [badgeClass, setBadgeClass] = useState('bg-success');
  const [history, setHistory] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Real-time BMI calculation (client-side + backend validated)
  useEffect(() => {
    const h = parseFloat(heightCm);
    const w = parseFloat(weightKg);
    if (h > 0 && w > 0) {
      const hM = h / 100;
      const computed = (w / (hM * hM)).toFixed(1);
      setBmi(computed);

      if (computed < 18.5) {
        setCategory('Underweight (< 18.5)');
        setBadgeClass('bg-warning text-dark');
      } else if (computed < 25.0) {
        setCategory('Normal Weight (18.5 - 24.9)');
        setBadgeClass('bg-success');
      } else if (computed < 30.0) {
        setCategory('Overweight (25.0 - 29.9)');
        setBadgeClass('bg-warning text-dark');
      } else if (computed < 35.0) {
        setCategory('Obese Class I (30.0 - 34.9)');
        setBadgeClass('bg-danger');
      } else if (computed < 40.0) {
        setCategory('Obese Class II (Severe 35.0 - 39.9)');
        setBadgeClass('bg-danger');
      } else {
        setCategory('Obese Class III (Morbid >= 40.0)');
        setBadgeClass('bg-danger');
      }
    } else {
      setBmi(null);
      setCategory('');
    }
  }, [heightCm, weightKg]);

  useEffect(() => {
    if (patientId) {
      loadHistory();
    }
  }, [patientId]);

  const loadHistory = async () => {
    try {
      const res = await axios.get(`/api/api/patient/${patientId || 1}/vitals/history`);
      setHistory(res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      let finalTemp = parseFloat(temperature);
      if (tempUnit === 'C' && finalTemp) {
        finalTemp = (finalTemp * 9 / 5) + 32;
      }

      const payload = {
        patientProfileId: patientId || 1,
        bloodPressureSystolic: parseInt(systolic) || null,
        bloodPressureDiastolic: parseInt(diastolic) || null,
        pulseRateBpm: parseInt(pulse) || null,
        temperatureFahrenheit: finalTemp || null,
        respiratoryRateBpm: parseInt(respRate) || null,
        spO2Percentage: parseInt(spo2) || null,
        bloodGlucoseMgDl: parseFloat(glucose) || null,
        heightCm: parseFloat(heightCm) || null,
        weightKg: parseFloat(weightKg) || null,
        bmi: bmi ? parseFloat(bmi) : null,
        recordedBy: 'Clinical Nurse / Attending Doctor'
      };

      await axios.post('/api/api/vitals', payload);
      setMessage('Vital signs & BMI recorded successfully!');
      loadHistory();
      if (onVitalsSaved) onVitalsSaved(payload);
    } catch (err) {
      setMessage('Failed to save vitals. Please check values.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="fw-bold mb-0 text-dark">
          <i className="bi bi-activity text-primary me-2"></i>
          Dynamic Vital Signs & Auto-Computed BMI Engine
        </h5>
        {bmi && (
          <span className={`badge ${badgeClass} px-3 py-2 rounded-pill fs-6`}>
            BMI: {bmi} kg/m² ({category})
          </span>
        )}
      </div>

      {message && (
        <div className={`alert ${message.includes('successfully') ? 'alert-success' : 'alert-danger'} py-2 small mb-3`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="row g-3 mb-3">
          {/* BP */}
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Systolic BP (mmHg)</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-heart-pulse"></i></span>
              <input type="number" className="form-control" value={systolic} onChange={e => setSystolic(e.target.value)} placeholder="120" />
            </div>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Diastolic BP (mmHg)</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-heart"></i></span>
              <input type="number" className="form-control" value={diastolic} onChange={e => setDiastolic(e.target.value)} placeholder="80" />
            </div>
          </div>
          {/* Pulse */}
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Heart Rate / Pulse (bpm)</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-speedometer2"></i></span>
              <input type="number" className="form-control" value={pulse} onChange={e => setPulse(e.target.value)} placeholder="72" />
            </div>
          </div>
          {/* SpO2 */}
          <div className="col-md-3">
            <label className="form-label small fw-semibold">SpO2 Blood Oxygen (%)</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-lungs"></i></span>
              <input type="number" className="form-control" value={spo2} onChange={e => setSpo2(e.target.value)} placeholder="98" />
            </div>
          </div>
        </div>

        <div className="row g-3 mb-3">
          {/* Temperature */}
          <div className="col-md-3">
            <div className="d-flex justify-content-between align-items-center">
              <label className="form-label small fw-semibold mb-0">Temperature</label>
              <div className="btn-group btn-group-sm" role="group">
                <button type="button" className={`btn btn-xs py-0 px-1 ${tempUnit === 'F' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setTempUnit('F')}>°F</button>
                <button type="button" className={`btn btn-xs py-0 px-1 ${tempUnit === 'C' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setTempUnit('C')}>°C</button>
              </div>
            </div>
            <div className="input-group input-group-sm mt-1">
              <span className="input-group-text"><i className="bi bi-thermometer-half"></i></span>
              <input type="number" step="0.1" className="form-control" value={temperature} onChange={e => setTemperature(e.target.value)} placeholder="98.4" />
            </div>
          </div>

          {/* Resp Rate */}
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Respiratory Rate (bpm)</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-wind"></i></span>
              <input type="number" className="form-control" value={respRate} onChange={e => setRespRate(e.target.value)} placeholder="18" />
            </div>
          </div>

          {/* Blood Glucose */}
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Random Blood Sugar (mg/dL)</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-droplet-half"></i></span>
              <input type="number" step="0.1" className="form-control" value={glucose} onChange={e => setGlucose(e.target.value)} placeholder="105" />
            </div>
          </div>

          {/* Height & Weight for BMI */}
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Height (cm) & Weight (kg)</label>
            <div className="d-flex gap-1">
              <input type="number" className="form-control form-control-sm" placeholder="Height cm" value={heightCm} onChange={e => setHeightCm(e.target.value)} />
              <input type="number" className="form-control form-control-sm" placeholder="Weight kg" value={weightKg} onChange={e => setWeightKg(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Real-Time BMI Card Bar */}
        <div className="p-3 bg-light rounded-3 mb-3 border">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span className="small fw-bold text-dark">Real-Time BMI Computation:</span>
            <span className="small text-muted">Weight / (Height in meters)²</span>
          </div>
          <div className="d-flex align-items-center gap-3">
            <div className="fs-3 fw-bold text-primary">{bmi || '--'} <span className="fs-6 text-muted">kg/m²</span></div>
            <div className="flex-grow-1">
              <div className="progress" style={{ height: '10px' }}>
                <div className="progress-bar bg-warning" style={{ width: '20%' }} title="Underweight (<18.5)"></div>
                <div className="progress-bar bg-success" style={{ width: '35%' }} title="Normal (18.5-24.9)"></div>
                <div className="progress-bar bg-warning" style={{ width: '25%' }} title="Overweight (25-29.9)"></div>
                <div className="progress-bar bg-danger" style={{ width: '20%' }} title="Obese (>=30)"></div>
              </div>
              <div className="d-flex justify-content-between small text-muted mt-1" style={{ fontSize: '10px' }}>
                <span>&lt; 18.5 (Under)</span>
                <span>18.5 - 24.9 (Normal)</span>
                <span>25.0 - 29.9 (Over)</span>
                <span>≥ 30.0 (Obese)</span>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm fw-bold px-3" disabled={saving}>
              {saving ? 'Recording...' : <><i className="bi bi-check-circle me-1"></i>Save Vitals</>}
            </button>
          </div>
        </div>
      </form>

      {/* Historical Vitals Trend Table */}
      {history.length > 0 && (
        <div className="mt-3">
          <h6 className="fw-bold small text-secondary mb-2"><i className="bi bi-clock-history me-1"></i>Historical Vitals Trend</h6>
          <div className="table-responsive" style={{ maxHeight: '200px' }}>
            <table className="table table-sm table-hover align-middle small mb-0">
              <thead className="table-light">
                <tr>
                  <th>Timestamp</th>
                  <th>BP (mmHg)</th>
                  <th>Heart Rate</th>
                  <th>Temp</th>
                  <th>SpO2</th>
                  <th>Glucose</th>
                  <th>BMI</th>
                  <th>Recorded By</th>
                </tr>
              </thead>
              <tbody>
                {history.map(h => (
                  <tr key={h.id}>
                    <td>{new Date(h.recordedAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</td>
                    <td className="fw-semibold">{h.bloodPressureSystolic}/{h.bloodPressureDiastolic}</td>
                    <td>{h.pulseRateBpm} bpm</td>
                    <td>{h.temperatureFahrenheit} °F</td>
                    <td><span className="badge bg-success-subtle text-success">{h.spO2Percentage}%</span></td>
                    <td>{h.bloodGlucoseMgDl ? `${h.bloodGlucoseMgDl} mg/dL` : '--'}</td>
                    <td><span className="badge bg-primary-subtle text-primary">{h.bmi || '--'}</span></td>
                    <td className="text-muted">{h.recordedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
