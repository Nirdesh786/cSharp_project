import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import AdminAnalyticsCharts from '../../components/AdminAnalyticsCharts';

export default function AdminPortal() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [beds, setBeds] = useState([
    { ward: 'General Ward A', total: 20, occupied: 12, available: 8, nurse: 'Staff Nurse Sunita' },
    { ward: 'Detoxification & Wellness Wing', total: 10, occupied: 7, available: 3, nurse: 'Nurse Anita' },
    { ward: 'Private Recovery Suites', total: 8, occupied: 6, available: 2, nurse: 'Nurse Priya' },
    { ward: 'ICU & Emergency Triage', total: 6, occupied: 5, available: 1, nurse: 'Critical Care Team' }
  ]);
  const [doctorsList, setDoctorsList] = useState([
    { name: 'Dr. Ananya Iyer', dept: 'General Medicine', status: 'In OPD Chamber', room: 'OPD-102', patientsToday: 18, rating: '4.9' },
    { name: 'Dr. Ramesh Kumar', dept: 'Detoxification & Rejuvenation', status: 'In Procedure', room: 'DETOX-04', patientsToday: 12, rating: '4.8' },
    { name: 'Dr. Vikram Singh', dept: 'Surgery & Wound Care', status: 'In OT 1', room: 'OT-1', patientsToday: 6, rating: '5.0' },
    { name: 'Dr. Priya Sharma', dept: 'Detoxification & Rejuvenation', status: 'Available', room: 'OPD-105', patientsToday: 14, rating: '4.9' },
    { name: 'Dr. Meera Joshi', dept: 'Integrative Medicine', status: 'Available', room: 'OPD-201', patientsToday: 9, rating: '4.7' }
  ]);

  useEffect(() => {
    axios.get('/api/api/overview').then(r => setOverview(r.data)).catch(console.error);
  }, []);

  const navItems = [
    { id: 'overview', label: 'Hospital Overview', icon: 'bi-speedometer2' },
    { id: 'analytics', label: 'Analytics & Graphs', icon: 'bi-pie-chart-fill' },
    { id: 'doctors', label: 'Doctors & Staff Roster', icon: 'bi-person-badge-fill' },
    { id: 'beds', label: 'Bed & Ward Census', icon: 'bi-hospital-fill' },
    { id: 'audit', label: 'ABDM Security & Audit', icon: 'bi-shield-check' }
  ];

  return (
    <div className="d-flex min-vh-100" style={{ background: '#f8fafc' }}>
      {/* Sidebar */}
      <div 
        className="mc-sidebar d-flex flex-column shadow-sm" 
        style={{ width: '270px', minHeight: '100vh', position: 'sticky', top: 0, zIndex: 100 }}
      >
        <div className="p-3 border-bottom d-flex align-items-center gap-3" style={{ background: '#0f172a' }}>
          <div className="rounded-3 bg-white p-2 d-flex align-items-center justify-content-center shadow-sm" style={{ width: 42, height: 42 }}>
            <i className="bi bi-shield-lock-fill text-warning fs-4"></i>
          </div>
          <div>
            <div className="text-white fw-bold brand-font fs-5 lh-1">MediCase</div>
            <div className="text-white-50 small mt-1" style={{ fontSize: '11px', letterSpacing: '0.05em' }}>HOSPITAL COMMAND CENTER</div>
          </div>
        </div>

        <div className="p-3 border-bottom bg-light">
          <div className="d-flex align-items-center gap-3">
            <div className="rounded-circle bg-dark text-white d-flex align-items-center justify-content-center fw-bold shadow-sm" style={{ width: 44, height: 44, fontSize: 16 }}>
              {user?.fullName?.[0] || 'A'}
            </div>
            <div className="overflow-hidden">
              <div className="fw-bold small text-dark text-truncate">{user?.fullName || 'Hospital Administrator'}</div>
              <span className="badge bg-danger-subtle text-danger" style={{ fontSize: '10px' }}>Super Admin Clearance</span>
            </div>
          </div>
        </div>

        <div className="p-3 flex-grow-1 overflow-auto">
          <div className="small text-uppercase fw-bold text-muted px-2 mb-2" style={{ fontSize: '10px', letterSpacing: '0.08em' }}>
            System Administration
          </div>
          {navItems.map(item => (
            <button 
              key={item.id} 
              className={`mc-nav-link w-100 border-0 ${activeTab === item.id ? 'active-admin' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <i className={`bi ${item.icon} fs-5`}></i>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="p-3 border-top bg-white">
          <div className="d-flex align-items-center justify-content-between p-2 rounded-3 bg-light border mb-2 small">
            <span className="text-muted">AIIA Server Engine</span>
            <span className="badge bg-success text-white badge-live-pulse">Connected</span>
          </div>
          <button className="btn btn-outline-danger btn-sm w-100 fw-semibold rounded-3 py-2" onClick={() => { logout(); navigate('/login'); }}>
            <i className="bi bi-box-arrow-right me-2"></i>Sign Out
          </button>
        </div>
      </div>

      {/* Main Panel */}
      <div className="flex-grow-1 p-4 p-md-5 overflow-auto">
        {activeTab === 'overview' && (
          <div>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pb-3 border-bottom">
              <div>
                <h3 className="fw-bold text-dark mb-1">Hospital Executive Command & Operations</h3>
                <div className="text-muted small">All India Institute of Ayurveda · Ministry of AYUSH Institutional Overview</div>
              </div>
              <div className="d-flex align-items-center gap-2 mt-3 mt-md-0">
                <span className="badge bg-success-subtle text-success border border-success p-2 px-3 rounded-pill fw-semibold">
                  <i className="bi bi-check-circle-fill me-1"></i>All 4 Clinical Wings Operational
                </span>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-sm-6 col-xl-3">
                <div className="mc-card p-4 h-100">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className="text-muted small fw-semibold">Total Registered Patients</span>
                    <span className="badge bg-primary-subtle text-primary p-2 rounded-3"><i className="bi bi-people-fill fs-5"></i></span>
                  </div>
                  <div className="fs-1 fw-bold text-primary">{overview?.totalPatients ?? 1}</div>
                  <div className="text-success small fw-semibold">↑ 18% new registrations this week</div>
                </div>
              </div>
              <div className="col-12 col-sm-6 col-xl-3">
                <div className="mc-card p-4 h-100">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className="text-muted small fw-semibold">Completed Consultations</span>
                    <span className="badge bg-success-subtle text-success p-2 rounded-3"><i className="bi bi-file-earmark-check-fill fs-5"></i></span>
                  </div>
                  <div className="fs-1 fw-bold text-success">{overview?.totalConsultations ?? 1}</div>
                  <div className="text-muted small">100% digital case sheet compliance</div>
                </div>
              </div>
              <div className="col-12 col-sm-6 col-xl-3">
                <div className="mc-card p-4 h-100">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className="text-muted small fw-semibold">Bed Occupancy Census</span>
                    <span className="badge bg-warning-subtle text-warning p-2 rounded-3"><i className="bi bi-hospital fs-5"></i></span>
                  </div>
                  <div className="fs-1 fw-bold text-dark">60.0%</div>
                  <div className="text-success small fw-semibold">14 Vacant Beds Ready for Admission</div>
                </div>
              </div>
              <div className="col-12 col-sm-6 col-xl-3">
                <div className="mc-card p-4 h-100">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className="text-muted small fw-semibold">Emergency Triage Alerts</span>
                    <span className="badge bg-danger-subtle text-danger p-2 rounded-3"><i className="bi bi-shield-exclamation fs-5"></i></span>
                  </div>
                  <div className="fs-1 fw-bold text-danger">0</div>
                  <div className="text-success small">Triage clean & monitored by AI</div>
                </div>
              </div>
            </div>

            {/* Bed census table */}
            <div className="mc-card p-4 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold text-dark mb-0"><i className="bi bi-hospital me-2 text-primary"></i>Ward-wise Live Bed Census & Care Allocations</h6>
                <button className="btn btn-outline-primary btn-sm fw-semibold rounded-pill px-3" onClick={() => setActiveTab('beds')}>
                  Manage Allocations →
                </button>
              </div>
              <div className="row g-3">
                {beds.map(b => (
                  <div key={b.ward} className="col-md-3">
                    <div className="p-3 border rounded-3 bg-light text-center mc-card-interactive">
                      <div className="fw-bold text-dark">{b.ward}</div>
                      <div className="fs-3 fw-bold text-success mt-1">{b.available} Free</div>
                      <div className="text-muted small">Capacity: {b.total} | Occupied: {b.occupied}</div>
                      <span className="badge bg-white text-secondary border mt-2 small">{b.nurse}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Embedded Live Analytics & Graphs */}
            <AdminAnalyticsCharts />
          </div>
        )}

        {activeTab === 'analytics' && (
          <div>
            <AdminAnalyticsCharts />
          </div>
        )}

        {activeTab === 'doctors' && (
          <div className="mc-card p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-0"><i className="bi bi-person-badge text-success me-2"></i>Active Duty Clinicians & Chamber Allocations</h5>
                <span className="text-muted small">Live status of doctors, OPD chambers, and daily patient count</span>
              </div>
              <button className="btn btn-primary btn-sm fw-semibold rounded-pill px-3" onClick={() => alert('Opening Doctor Roster Allocation...')}>
                + Add Doctor to Shift
              </button>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Doctor Name</th>
                    <th>Department</th>
                    <th>Chamber / Room</th>
                    <th>Duty Status</th>
                    <th>Patients Seen Today</th>
                    <th>Patient Rating</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {doctorsList.map((d, i) => (
                    <tr key={i}>
                      <td>
                        <div className="fw-bold text-dark">{d.name}</div>
                        <div className="text-muted" style={{ fontSize: '11px' }}>AIIA Faculty Specialist</div>
                      </td>
                      <td><span className="badge bg-light text-dark border">{d.dept}</span></td>
                      <td><span className="badge bg-secondary px-2 py-1">{d.room}</span></td>
                      <td>
                        <span className={`badge ${d.status === 'In OPD Chamber' ? 'bg-success' : d.status === 'In OT 1' ? 'bg-danger' : 'bg-primary'} px-3 py-1 rounded-pill`}>
                          {d.status}
                        </span>
                      </td>
                      <td><strong className="fs-6">{d.patientsToday}</strong></td>
                      <td><span className="text-warning fw-bold">★ {d.rating}</span></td>
                      <td>
                        <button className="btn btn-outline-primary btn-sm" onClick={() => alert(`Reallocating queue for ${d.name}`)}>Manage Queue</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'beds' && (
          <div className="mc-card p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-0"><i className="bi bi-hospital me-2 text-primary"></i>In-Patient Ward & Bed Reservation Console</h5>
                <span className="text-muted small">Admit, transfer, or discharge patients across hospital wards</span>
              </div>
              <button className="btn btn-primary btn-sm fw-semibold rounded-pill px-3" onClick={() => alert('New Admission allocated!')}>
                + Admit Patient to Bed
              </button>
            </div>
            <div className="table-responsive">
              <table className="table table-bordered align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Ward / Category</th>
                    <th>Total Capacity</th>
                    <th>Occupied</th>
                    <th>Vacant Beds</th>
                    <th>Assigned Staff Nurse</th>
                    <th>Occupancy %</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {beds.map((b, i) => (
                    <tr key={i}>
                      <td className="fw-bold text-dark">{b.ward}</td>
                      <td>{b.total}</td>
                      <td className="text-danger fw-bold">{b.occupied}</td>
                      <td className="text-success fw-bold">{b.available}</td>
                      <td>{b.nurse}</td>
                      <td style={{ width: '180px' }}>
                        <div className="d-flex align-items-center gap-2">
                          <div className="progress flex-grow-1" style={{ height: '8px' }}>
                            <div className="progress-bar bg-success" style={{ width: `${(b.occupied / b.total) * 100}%` }}></div>
                          </div>
                          <span className="fw-bold text-muted small">{Math.round((b.occupied / b.total) * 100)}%</span>
                        </div>
                      </td>
                      <td>
                        <button className="btn btn-outline-secondary btn-sm" onClick={() => alert(`Opening bed layout for ${b.ward}`)}>View Layout</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="mc-card p-4">
            <h5 className="fw-bold text-dark mb-3"><i className="bi bi-shield-check text-success me-2"></i>ABDM Security & Electronic Health Record Audit Trail</h5>
            <div className="list-group list-group-flush small">
              <div className="list-group-item p-3 border-bottom">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <strong className="text-dark">Patient Rohit Patel (MC-2026-0001) FHIR Record Access</strong>
                    <div className="text-muted mt-1">Accessed by Dr. Ananya Iyer at OPD-102 | Patient Electronic Consent Verified</div>
                  </div>
                  <span className="badge bg-success-subtle text-success">PASSED</span>
                </div>
              </div>
              <div className="list-group-item p-3 border-bottom">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <strong className="text-dark">Digital Case Sheet PDF Generation & Cryptographic Sign-Off</strong>
                    <div className="text-muted mt-1">SHA-256 integrity stamp attached • ABDM Gateway Milestone 1 Compliant</div>
                  </div>
                  <span className="badge bg-success-subtle text-success">SIGNED</span>
                </div>
              </div>
              <div className="list-group-item p-3">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <strong className="text-dark">Aushadhi Inventory Stock Sync</strong>
                    <div className="text-muted mt-1">Dispensed: Triphala Churna, Ashwagandha Capsule | Stock levels updated in real-time</div>
                  </div>
                  <span className="badge bg-primary-subtle text-primary">SYNCED</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
