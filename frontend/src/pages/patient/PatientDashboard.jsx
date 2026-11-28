import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import PatientTimeline from '../../components/PatientTimeline';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [latestVitals, setLatestVitals] = useState({
    bp: '120/80',
    pulse: 74,
    spo2: 98,
    temp: '98.4',
    bmi: 23.5,
    category: 'Normal'
  });

  useEffect(() => {
    fetch('/api/api/overview', { credentials: 'include' })
      .then(r => r.json()).then(setStats).catch(() => {});

    setAppointments([
      { id: 1, doctor: 'Dr. Ananya Iyer', dept: 'General Medicine', date: '2026-11-30', time: '10:30 AM', token: 'T-004', status: 'Confirmed', room: 'OPD-102' },
      { id: 2, doctor: 'Dr. Ramesh Kumar', dept: 'Detoxification & Rejuvenation', date: '2026-12-05', time: '02:00 PM', token: 'T-011', status: 'Pending', room: 'DETOX-04' },
    ]);
  }, []);

  const cards = [
    { label: 'Upcoming Consultations', value: '2', subtitle: 'Next on Nov 30', icon: 'bi-calendar-check-fill', color: 'primary', link: '/patient/book', bgGradient: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)' },
    { label: 'Active e-Prescriptions', value: '1', subtitle: 'Triphala & Ashwagandha', icon: 'bi-capsule-pill', color: 'success', link: '/patient/prescriptions', bgGradient: 'linear-gradient(135deg, #10b981 0%, #047857 100%)' },
    { label: 'Clinical Case Records', value: '3', subtitle: 'Verified EHR & AYUSH', icon: 'bi-file-earmark-medical-fill', color: 'info', link: '/patient/history', bgGradient: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)' },
    { label: 'Allergy Alerts Logged', value: '1 Active', subtitle: 'Sulphonamides (High)', icon: 'bi-shield-exclamation', color: 'danger', link: '/patient/history', bgGradient: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)' },
  ];

  return (
    <div className="p-4 p-md-5">
      {/* Hero Welcome Banner */}
      <div className="patient-hero-banner p-4 p-md-5 mb-4 shadow-md">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center position-relative" style={{ zIndex: 1 }}>
          <div>
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="badge bg-white text-primary px-3 py-1 rounded-pill fw-bold small">
                <i className="bi bi-shield-check me-1"></i>ABDM Health Record
              </span>
              <span className="badge bg-success text-white px-3 py-1 rounded-pill fw-semibold small badge-live-pulse">
                OPD Open Today
              </span>
            </div>
            <h2 className="fw-bold mb-1 display-6">
              Welcome back, {user?.fullName || 'Rohit Patel'} 👋
            </h2>
            <p className="opacity-90 mb-3 text-white lead fs-6">
              All India Institute of Ayurveda (AIIA) Digital Health Portal · MRN: <strong>{user?.patientId || 'MC-2026-0001'}</strong>
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link to="/patient/book" className="btn btn-light text-primary fw-bold px-3 py-2 rounded-3 shadow-sm">
                <i className="bi bi-calendar-plus-fill me-2"></i>Book New Appointment
              </Link>
              <Link to="/patient/consult" className="btn btn-outline-light fw-bold px-3 py-2 rounded-3">
                <i className="bi bi-camera-video-fill me-2"></i>Enter Online Chamber
              </Link>
              <button 
                className="btn btn-dark bg-opacity-25 border-light text-white fw-semibold px-3 py-2 rounded-3"
                onClick={() => window.open('/api/api/patient/1/casesheet/pdf', '_blank')}
              >
                <i className="bi bi-file-earmark-pdf-fill me-2"></i>Download Case PDF
              </button>
            </div>
          </div>
          <div className="d-none d-lg-block text-center mt-3 mt-md-0">
            <i className="bi bi-heart-pulse text-white" style={{ fontSize: '5rem', opacity: 0.85 }}></i>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="row g-3 mb-4">
        {cards.map(c => (
          <div key={c.label} className="col-12 col-sm-6 col-xl-3">
            <Link to={c.link} className="text-decoration-none">
              <div className="mc-card p-3 p-md-4 h-100 position-relative overflow-hidden">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <span className="small fw-semibold text-muted">{c.label}</span>
                  <div className="rounded-3 p-2 text-white" style={{ background: c.bgGradient }}>
                    <i className={`bi ${c.icon} fs-5`}></i>
                  </div>
                </div>
                <div className="fs-2 fw-bold text-dark">{c.value}</div>
                <div className="small text-muted mt-1">{c.subtitle}</div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* Real-time Health Vitals Strip */}
      <div className="mc-card p-4 mb-4 bg-white">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-activity text-primary fs-4"></i>
            <div>
              <h6 className="fw-bold mb-0 text-dark">My Latest Clinical Vitals & BMI Status</h6>
              <span className="text-muted small">Recorded during your last physical examination at AIIA</span>
            </div>
          </div>
          <Link to="/patient/history" className="btn btn-sm btn-outline-primary fw-semibold rounded-pill px-3">
            View Complete Vitals Log →
          </Link>
        </div>

        <div className="row g-3">
          <div className="col-6 col-md-2">
            <div className="p-3 border rounded-3 bg-light text-center">
              <div className="text-muted small">Blood Pressure</div>
              <div className="fs-5 fw-bold text-primary mt-1">{latestVitals.bp} <span className="small fw-normal text-muted">mmHg</span></div>
              <span className="badge bg-success-subtle text-success small">Normal</span>
            </div>
          </div>
          <div className="col-6 col-md-2">
            <div className="p-3 border rounded-3 bg-light text-center">
              <div className="text-muted small">Heart Rate</div>
              <div className="fs-5 fw-bold text-success mt-1">{latestVitals.pulse} <span className="small fw-normal text-muted">bpm</span></div>
              <span className="badge bg-success-subtle text-success small">Resting</span>
            </div>
          </div>
          <div className="col-6 col-md-2">
            <div className="p-3 border rounded-3 bg-light text-center">
              <div className="text-muted small">Blood Oxygen (SpO2)</div>
              <div className="fs-5 fw-bold text-info mt-1">{latestVitals.spo2}%</div>
              <span className="badge bg-info-subtle text-info small">Optimal</span>
            </div>
          </div>
          <div className="col-6 col-md-2">
            <div className="p-3 border rounded-3 bg-light text-center">
              <div className="text-muted small">Body Temp</div>
              <div className="fs-5 fw-bold text-warning mt-1">{latestVitals.temp} <span className="small fw-normal text-muted">°F</span></div>
              <span className="badge bg-light text-muted small">Afebrile</span>
            </div>
          </div>
          <div className="col-6 col-md-2">
            <div className="p-3 border rounded-3 bg-light text-center">
              <div className="text-muted small">Body Mass Index</div>
              <div className="fs-5 fw-bold text-primary mt-1">{latestVitals.bmi} <span className="small fw-normal text-muted">kg/m²</span></div>
              <span className="badge bg-success text-white small">Healthy Weight</span>
            </div>
          </div>
          <div className="col-6 col-md-2">
            <div className="p-3 border rounded-3 bg-light text-center">
              <div className="text-muted small">Prakriti Dosha</div>
              <div className="fs-6 fw-bold text-dark mt-1">Vata-Pitta</div>
              <span className="badge bg-warning-subtle text-dark small">Mandagni Fire</span>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        {/* Upcoming Appointments */}
        <div className="col-lg-7">
          <div className="mc-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h6 className="fw-bold mb-0 text-dark"><i className="bi bi-calendar3 me-2 text-primary"></i>My Upcoming OPD Appointments</h6>
                <span className="text-muted small">Live token queuing and room allocation status</span>
              </div>
              <Link to="/patient/book" className="btn btn-primary btn-sm fw-semibold rounded-pill px-3">
                <i className="bi bi-plus-lg me-1"></i>New Booking
              </Link>
            </div>

            {appointments.map(a => (
              <div key={a.id} className="p-3 border rounded-3 mb-3 bg-light mc-card-interactive">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <span className="badge bg-dark fs-6 px-2 py-1">{a.token}</span>
                      <strong className="text-dark fs-6">{a.doctor}</strong>
                      <span className="badge bg-primary-subtle text-primary">{a.room}</span>
                    </div>
                    <div className="text-muted small mt-1">
                      <i className="bi bi-hospital me-1"></i>{a.dept} • <i className="bi bi-calendar-event me-1"></i>{a.date} at {a.time}
                    </div>
                  </div>
                  <span className={`badge ${a.status === 'Confirmed' ? 'bg-success text-white' : 'bg-warning text-dark'} px-3 py-1 rounded-pill`}>
                    {a.status}
                  </span>
                </div>
              </div>
            ))}

            {/* Live Bed Census Quick View */}
            <div className="p-3 rounded-3 bg-primary-subtle border border-primary-subtle mt-3">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="fw-bold text-primary small"><i className="bi bi-hospital me-1"></i>Hospital Admission & Ward Availability</div>
                  <div className="text-muted" style={{ fontSize: '11px' }}>14 total beds available today in General, Detoxification & Private wards.</div>
                </div>
                <Link to="/patient/book" className="btn btn-primary btn-sm fw-semibold">View Wards</Link>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions & AI Assistant Pill */}
        <div className="col-lg-5">
          <div className="mc-card p-4 h-100">
            <h6 className="fw-bold mb-3 text-dark"><i className="bi bi-lightning-charge-fill me-2 text-warning"></i>Quick Care Actions</h6>
            {[
              { label: 'Consult with MediCase AI', subtitle: 'Check medicine dosage & symptoms', icon: 'bi-robot', link: '/patient/ai', color: 'primary' },
              { label: 'Join Virtual Video Chamber', subtitle: 'Live tele-consultation with doctor', icon: 'bi-camera-video-fill', link: '/patient/consult', color: 'success' },
              { label: 'Active Prescriptions & Dosages', subtitle: 'View ongoing medications and instructions', icon: 'bi-capsule', link: '/patient/prescriptions', color: 'info' },
              { label: 'Download Case Encounter PDF', subtitle: 'Signed official medical case record', icon: 'bi-file-earmark-pdf-fill', action: () => window.open('/api/api/patient/1/casesheet/pdf', '_blank'), color: 'danger' },
            ].map(a => (
              <div 
                key={a.label} 
                onClick={a.action ? a.action : undefined}
                className="p-3 rounded-3 mb-2 border mc-card-interactive d-flex align-items-center gap-3"
              >
                {a.link ? (
                  <Link to={a.link} className="text-decoration-none d-flex align-items-center gap-3 w-100 text-dark">
                    <div className={`rounded-circle bg-${a.color}-subtle text-${a.color} p-2 d-flex align-items-center justify-content-center`} style={{ width: 42, height: 42 }}>
                      <i className={`bi ${a.icon} fs-5`}></i>
                    </div>
                    <div className="flex-grow-1">
                      <div className="fw-bold small">{a.label}</div>
                      <div className="text-muted" style={{ fontSize: '11px' }}>{a.subtitle}</div>
                    </div>
                    <i className="bi bi-chevron-right text-muted small"></i>
                  </Link>
                ) : (
                  <div className="d-flex align-items-center gap-3 w-100 cursor-pointer">
                    <div className={`rounded-circle bg-${a.color}-subtle text-${a.color} p-2 d-flex align-items-center justify-content-center`} style={{ width: 42, height: 42 }}>
                      <i className={`bi ${a.icon} fs-5`}></i>
                    </div>
                    <div className="flex-grow-1">
                      <div className="fw-bold small">{a.label}</div>
                      <div className="text-muted" style={{ fontSize: '11px' }}>{a.subtitle}</div>
                    </div>
                    <i className="bi bi-download text-muted small"></i>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Longitudinal Timeline Section */}
      <PatientTimeline patientId={1} />
    </div>
  );
}
