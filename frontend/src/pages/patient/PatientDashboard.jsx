import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    fetch('/api/api/overview', { credentials: 'include' })
      .then(r => r.json()).then(setStats).catch(() => {});
    // Mock upcoming appointments
    setAppointments([
      { id: 1, doctor: 'Dr. Ananya Iyer', dept: 'Kayachikitsa', date: '2026-11-20', time: '10:30 AM', token: 'T-004', status: 'Confirmed' },
      { id: 2, doctor: 'Dr. Ramesh Kumar', dept: 'Panchakarma', date: '2026-11-25', time: '02:00 PM', token: 'T-011', status: 'Pending' },
    ]);
  }, []);

  const cards = [
    { label: 'Upcoming Appointments', value: 2, icon: 'bi-calendar-check', color: 'primary', link: '/patient/book' },
    { label: 'Active Prescriptions', value: 1, icon: 'bi-capsule', color: 'success', link: '/patient/prescriptions' },
    { label: 'Medical Reports', value: 3, icon: 'bi-file-earmark-medical', color: 'info', link: '/patient/history' },
    { label: 'Follow-up Due', value: 1, icon: 'bi-alarm', color: 'warning', link: '/patient/book' },
  ];

  return (
    <div className="p-4">
      {/* Welcome */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4" style={{ background: 'linear-gradient(135deg,#0d6efd,#0056b3)', color: 'white' }}>
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h4 className="fw-bold mb-1">Namaste, {user?.fullName?.split(' ')[0] || 'Patient'} 🙏</h4>
            <p className="mb-2 opacity-75">Welcome to your health portal · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <span className="badge bg-white text-primary fw-semibold">MRN: {user?.patientId || 'MC-2026-0001'}</span>
          </div>
          <i className="bi bi-person-heart" style={{ fontSize: '4rem', opacity: 0.3 }}></i>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="row g-3 mb-4">
        {cards.map(c => (
          <div key={c.label} className="col-6 col-md-3">
            <Link to={c.link} className="text-decoration-none">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 hover-shadow">
                <div className={`text-${c.color} mb-1`}><i className={`bi ${c.icon} fs-4`}></i></div>
                <div className="fs-2 fw-bold text-dark">{c.value}</div>
                <div className="small text-muted">{c.label}</div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="row g-4">
        {/* Upcoming Appointments */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0"><i className="bi bi-calendar3 me-2 text-primary"></i>Upcoming Appointments</h6>
              <Link to="/patient/book" className="btn btn-primary btn-sm"><i className="bi bi-plus-lg me-1"></i>Book New</Link>
            </div>
            {appointments.map(a => (
              <div key={a.id} className="p-3 border rounded-3 mb-2 d-flex justify-content-between align-items-center">
                <div>
                  <div className="fw-semibold small">{a.doctor}</div>
                  <div className="text-muted" style={{ fontSize: '12px' }}>{a.dept} · {a.date} at {a.time}</div>
                  <span className="badge bg-dark-subtle text-dark" style={{ fontSize: '11px' }}>Token: {a.token}</span>
                </div>
                <span className={`badge ${a.status === 'Confirmed' ? 'bg-success' : 'bg-warning text-dark'}`}>{a.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h6 className="fw-bold mb-3"><i className="bi bi-lightning-fill me-2 text-warning"></i>Quick Actions</h6>
            {[
              { label: 'Ask AI Health Assistant', icon: 'bi-robot', link: '/patient/ai', color: 'primary' },
              { label: 'Book Appointment', icon: 'bi-calendar-plus', link: '/patient/book', color: 'success' },
              { label: 'Online Consultation', icon: 'bi-camera-video', link: '/patient/consult', color: 'info' },
              { label: 'View Prescriptions', icon: 'bi-capsule', link: '/patient/prescriptions', color: 'warning' },
              { label: 'Upload Health Reports', icon: 'bi-cloud-upload', link: '/patient/history', color: 'secondary' },
            ].map(a => (
              <Link key={a.label} to={a.link} className={`d-flex align-items-center gap-3 p-2 rounded-3 mb-2 text-decoration-none text-${a.color}`}
                style={{ background: `var(--bs-${a.color}-bg, #f8f9fa)` }}>
                <i className={`bi ${a.icon} fs-5`}></i>
                <span className="small fw-semibold">{a.label}</span>
                <i className="bi bi-chevron-right ms-auto small opacity-50"></i>
              </Link>
            ))}
          </div>

          {/* Health Tip */}
          <div className="card border-0 shadow-sm rounded-4 p-3 mt-3" style={{ background: '#fff8e1' }}>
            <div className="d-flex gap-2">
              <i className="bi bi-lightbulb-fill text-warning fs-5"></i>
              <div>
                <div className="fw-semibold small">Daily Ayurvedic Tip</div>
                <div className="text-muted" style={{ fontSize: '12px' }}>Drink warm water with ginger and tulsi in the morning to improve Agni (digestive fire) and boost immunity.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
