import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ROLE_PORTALS = {
  Patient: '/patient',
  Doctor: '/doctor',
  Admin: '/admin',
  SuperAdmin: '/admin',
  Management: '/management',
  Nurse: '/admin',
  Receptionist: '/admin',
  Pharmacist: '/admin',
};

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      const portal = ROLE_PORTALS[user.role] || '/';
      navigate(portal, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = (email, password) => {
    setForm({ email, password });
    setError('');
  };

  return (
    <div className="min-vh-100 d-flex" style={{ background: 'linear-gradient(135deg, #0d6efd11 0%, #198754 11 100%)' }}>
      {/* Left Hero */}
      <div className="d-none d-lg-flex flex-column justify-content-center align-items-center bg-primary text-white p-5" style={{ width: '45%', background: 'linear-gradient(160deg,#0d47a1,#1565c0,#0d6efd)' }}>
        <div className="text-center">
          <i className="bi bi-heart-pulse-fill" style={{ fontSize: '5rem', opacity: 0.9 }}></i>
          <h1 className="fw-bold mt-3 display-5">MediCase</h1>
          <p className="lead opacity-75 mt-2">AI-Powered Digital Patient<br />History & Clinical Management</p>
          <div className="mt-4 p-3 rounded-3" style={{ background: 'rgba(255,255,255,0.12)' }}>
            <div className="small opacity-90"><i className="bi bi-shield-check me-2"></i>Ministry of AYUSH · AIIA New Delhi</div>
            <div className="small opacity-90 mt-1"><i className="bi bi-translate me-2"></i>Multilingual · Voice Enabled · AI Assisted</div>
            <div className="small opacity-90 mt-1"><i className="bi bi-people-fill me-2"></i>Patients · Doctors · Admin · Management</div>
          </div>
        </div>
      </div>

      {/* Right Login */}
      <div className="flex-grow-1 d-flex flex-column justify-content-center align-items-center p-4 bg-white">
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <div className="d-lg-none text-center mb-4">
            <i className="bi bi-heart-pulse-fill text-primary" style={{ fontSize: '2.5rem' }}></i>
            <h2 className="fw-bold text-primary">MediCase</h2>
          </div>

          <h3 className="fw-bold text-dark mb-1">Welcome Back</h3>
          <p className="text-muted small mb-4">Sign in to your portal</p>

          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 py-2 small">
              <i className="bi bi-exclamation-triangle-fill"></i> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-semibold small text-secondary">Email Address</label>
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-envelope"></i></span>
                <input type="email" className="form-control" placeholder="your@email.com"
                  value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
            </div>
            <div className="mb-4">
              <label className="form-label fw-semibold small text-secondary">Password</label>
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-lock"></i></span>
                <input type="password" className="form-control" placeholder="••••••••"
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary w-100 fw-bold py-2" disabled={loading}>
              {loading ? <><span className="spinner-border spinner-border-sm me-2" />Signing in...</> : 'Sign In to MediCase'}
            </button>
          </form>

          <div className="text-center mt-3">
            <span className="text-muted small">New patient? </span>
            <Link to="/register" className="small fw-semibold text-primary">Register here</Link>
          </div>

          {/* Demo Credentials */}
          <div className="mt-4 p-3 rounded-3 border bg-light">
            <div className="small fw-bold text-secondary mb-2"><i className="bi bi-info-circle me-1"></i>Demo Credentials</div>
            {[
              { label: 'Patient', email: 'rohit.patel@patient.medicase.in', password: 'Patient@123', color: 'primary' },
              { label: 'Doctor', email: 'dr.ananya@aiia.gov.in', password: 'Doctor@123', color: 'success' },
              { label: 'Admin', email: 'admin@aiia.gov.in', password: 'Admin@123', color: 'danger' },
              { label: 'Super Admin', email: 'superadmin@medicase.in', password: 'SuperAdmin@123', color: 'dark' },
            ].map(d => (
              <button key={d.label} className={`btn btn-outline-${d.color} btn-sm me-1 mb-1`}
                onClick={() => demoLogin(d.email, d.password)} type="button">
                {d.label}
              </button>
            ))}
            <div className="text-muted" style={{ fontSize: '0.7rem' }} className="mt-1 text-muted" style={{ fontSize: '11px' }}>
              Click a role button, then Sign In
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
