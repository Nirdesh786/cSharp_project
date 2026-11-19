import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    fullName: '', dateOfBirth: '', gender: '', phone: '', email: '', password: '', confirmPassword: '',
    address: '', city: '', state: '', pinCode: '', bloodGroup: '', emergencyContactName: '', emergencyContactPhone: '', abhaId: ''
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    setError('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      await register(form);
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center py-4">
      <div className="card border-0 shadow rounded-4 p-4 p-md-5" style={{ width: '100%', maxWidth: '600px' }}>
        <div className="text-center mb-4">
          <i className="bi bi-person-plus-fill text-primary" style={{ fontSize: '2rem' }}></i>
          <h3 className="fw-bold mt-2 mb-0">Patient Registration</h3>
          <p className="text-muted small">Create your MediCase health account</p>
        </div>

        {/* Progress */}
        <div className="d-flex gap-2 mb-4">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex-grow-1 rounded-pill" style={{ height: '6px', background: s <= step ? '#0d6efd' : '#dee2e6' }} />
          ))}
        </div>
        <div className="small text-muted mb-3 fw-semibold">
          Step {step} of 3: {step === 1 ? 'Personal Info' : step === 2 ? 'Contact & Address' : 'Medical Basics'}
        </div>

        {error && <div className="alert alert-danger small py-2">{error}</div>}

        {/* Step 1 */}
        {step === 1 && (
          <div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Full Name *</label>
              <input className="form-control" placeholder="As per Aadhaar" value={form.fullName} onChange={e => set('fullName', e.target.value)} required />
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Date of Birth *</label>
                <input type="date" className="form-control" value={form.dateOfBirth} onChange={e => set('dateOfBirth', e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Gender *</label>
                <select className="form-select" value={form.gender} onChange={e => set('gender', e.target.value)} required>
                  <option value="">Select...</option>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Email *</label>
              <input type="email" className="form-control" value={form.email} onChange={e => set('email', e.target.value)} required />
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Password *</label>
                <input type="password" className="form-control" value={form.password} onChange={e => set('password', e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Confirm Password *</label>
                <input type="password" className="form-control" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} required />
              </div>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Phone Number *</label>
              <input className="form-control" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={e => set('phone', e.target.value)} />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Full Address</label>
              <textarea className="form-control" rows={2} value={form.address} onChange={e => set('address', e.target.value)} />
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">City</label>
                <input className="form-control" value={form.city} onChange={e => set('city', e.target.value)} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">State</label>
                <input className="form-control" value={form.state} onChange={e => set('state', e.target.value)} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">PIN Code</label>
                <input className="form-control" value={form.pinCode} onChange={e => set('pinCode', e.target.value)} />
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Emergency Contact Name</label>
              <input className="form-control" value={form.emergencyContactName} onChange={e => set('emergencyContactName', e.target.value)} />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Emergency Contact Phone</label>
              <input className="form-control" value={form.emergencyContactPhone} onChange={e => set('emergencyContactPhone', e.target.value)} />
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Blood Group</label>
              <select className="form-select" value={form.bloodGroup} onChange={e => set('bloodGroup', e.target.value)}>
                <option value="">Unknown / Not sure</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">ABHA ID (Optional)</label>
              <input className="form-control" placeholder="XX-XXXX-XXXX-XXXX" value={form.abhaId} onChange={e => set('abhaId', e.target.value)} />
              <div className="form-text">Ayushman Bharat Health Account ID, if available</div>
            </div>
            <div className="alert alert-info small py-2">
              <i className="bi bi-shield-check me-1"></i> Your health data is encrypted and stored securely as per ABDM guidelines.
            </div>
          </div>
        )}

        <div className="d-flex justify-content-between mt-4">
          {step > 1
            ? <button className="btn btn-outline-secondary" onClick={() => setStep(s => s - 1)}>← Back</button>
            : <Link to="/login" className="btn btn-outline-secondary">← Login</Link>
          }
          {step < 3
            ? <button className="btn btn-primary" onClick={() => setStep(s => s + 1)} disabled={!form.fullName || !form.email || !form.password}>Next →</button>
            : <button className="btn btn-success fw-bold" onClick={handleSubmit} disabled={loading}>
                {loading ? <><span className="spinner-border spinner-border-sm me-2" />Registering...</> : '✓ Create My Account'}
              </button>
          }
        </div>
      </div>
    </div>
  );
}
