import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

export default function AdminPortal() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [beds, setBeds] = useState([
    { ward: 'General Ward A', total: 20, occupied: 12, available: 8 },
    { ward: 'Panchakarma Wing', total: 10, occupied: 7, available: 3 },
    { ward: 'Private Rooms', total: 8, occupied: 6, available: 2 },
    { ward: 'ICU & Emergency', total: 6, occupied: 5, available: 1 }
  ]);
  const [doctorsList, setDoctorsList] = useState([
    { name: 'Dr. Ananya Iyer', dept: 'Kayachikitsa', status: 'In OPD Chamber', room: 'OPD-102', patientsToday: 18 },
    { name: 'Dr. Ramesh Kumar', dept: 'Panchakarma', status: 'In Procedure', room: 'PK-04', patientsToday: 12 },
    { name: 'Dr. Vikram Singh', dept: 'Shalya Tantra', status: 'In OT 1', room: 'OT-1', patientsToday: 6 },
    { name: 'Dr. Priya Sharma', dept: 'Panchakarma', status: 'Available', room: 'OPD-105', patientsToday: 14 },
    { name: 'Dr. Meera Joshi', dept: 'Integrative Medicine', status: 'Available', room: 'OPD-201', patientsToday: 9 }
  ]);

  useEffect(() => {
    axios.get('/api/api/overview').then(r => setOverview(r.data)).catch(console.error);
  }, []);

  return (
    <div className="d-flex min-vh-100" style={{ background: '#f8fafc' }}>
      {/* Sidebar */}
      <div className="bg-white border-end shadow-sm d-flex flex-column" style={{ width: '250px', minHeight: '100vh' }}>
        <div className="p-3 border-bottom d-flex align-items-center gap-2" style={{ background: '#0f172a' }}>
          <i className="bi bi-shield-lock-fill text-warning fs-4"></i>
          <div>
            <div className="text-white fw-bold">MediCase Admin</div>
            <div className="text-white-50" style={{ fontSize: '11px' }}>Hospital Command Center</div>
          </div>
        </div>

        <div className="p-3 border-bottom">
          <div className="fw-bold small text-dark">{user?.fullName || 'Hospital Administrator'}</div>
          <div className="badge bg-danger-subtle text-danger small">Full System Clearance</div>
        </div>

        <div className="p-2 flex-grow-1">
          <button className={`btn w-100 text-start small mb-1 fw-semibold ${activeTab === 'overview' ? 'btn-dark text-white' : 'btn-light'}`} onClick={() => setActiveTab('overview')}>
            <i className="bi bi-speedometer2 me-2"></i>Hospital Overview
          </button>
          <button className={`btn w-100 text-start small mb-1 fw-semibold ${activeTab === 'doctors' ? 'btn-dark text-white' : 'btn-light'}`} onClick={() => setActiveTab('doctors')}>
            <i className="bi bi-person-badge me-2"></i>Doctors & Staff Monitor
          </button>
          <button className={`btn w-100 text-start small mb-1 fw-semibold ${activeTab === 'beds' ? 'btn-dark text-white' : 'btn-light'}`} onClick={() => setActiveTab('beds')}>
            <i className="bi bi-hospital me-2"></i>Bed & Ward Census
          </button>
          <button className={`btn w-100 text-start small mb-1 fw-semibold ${activeTab === 'audit' ? 'btn-dark text-white' : 'btn-light'}`} onClick={() => setActiveTab('audit')}>
            <i className="bi bi-shield-check me-2"></i>Audit & Compliance
          </button>
        </div>

        <div className="p-3 border-top">
          <button className="btn btn-outline-danger btn-sm w-100" onClick={() => { logout(); navigate('/login'); }}>
            <i className="bi bi-box-arrow-right me-2"></i>Logout
          </button>
        </div>
      </div>

      {/* Main Panel */}
      <div className="flex-grow-1 p-4 overflow-auto">
        {activeTab === 'overview' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h4 className="fw-bold text-dark mb-0">Hospital Operational Command</h4>
                <div className="text-muted small">All India Institute of Ayurveda · Real-time Metrics</div>
              </div>
              <span className="badge bg-success-subtle text-success border border-success p-2">
                All 4 Department Wings Operational
              </span>
            </div>

            {/* Quick Metrics */}
            <div className="row g-3 mb-4">
              <div className="col-md-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                  <div className="text-muted small">Total Patient Footfall</div>
                  <div className="fs-2 fw-bold text-primary">{overview?.totalPatients ?? 1}</div>
                  <div className="text-success small fw-semibold">↑ Active Today</div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                  <div className="text-muted small">OPD Completed</div>
                  <div className="fs-2 fw-bold text-success">{overview?.totalConsultations ?? 1}</div>
                  <div className="text-muted small">Digital Prescriptions Generated</div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                  <div className="text-muted small">Bed Occupancy Rate</div>
                  <div className="fs-2 fw-bold text-warning">70.4%</div>
                  <div className="text-muted small">14 Free Beds Available</div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                  <div className="text-muted small">Emergency Red-Flags</div>
                  <div className="fs-2 fw-bold text-danger">0</div>
                  <div className="text-success small">Triage Clean</div>
                </div>
              </div>
            </div>

            {/* Bed census table */}
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <h6 className="fw-bold text-dark mb-3"><i className="bi bi-hospital me-2 text-primary"></i>Ward-wise Bed Availability (Live)</h6>
              <div className="row g-3">
                {beds.map(b => (
                  <div key={b.ward} className="col-md-3">
                    <div className="p-3 border rounded-3 bg-light text-center">
                      <div className="fw-bold">{b.ward}</div>
                      <div className="fs-4 fw-bold text-success mt-1">{b.available} Free</div>
                      <div className="text-muted small">Total: {b.total} | Occupied: {b.occupied}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'doctors' && (
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h6 className="fw-bold text-dark mb-3"><i className="bi bi-person-badge text-success me-2"></i>Active Duty Doctors & Specialists</h6>
            <div className="table-responsive">
              <table className="table table-hover align-middle small">
                <thead className="table-light">
                  <tr>
                    <th>Doctor Name</th>
                    <th>Department</th>
                    <th>Chamber / Room</th>
                    <th>Current Status</th>
                    <th>Patients Seen Today</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {doctorsList.map((d, i) => (
                    <tr key={i}>
                      <td className="fw-bold text-dark">{d.name}</td>
                      <td>{d.dept}</td>
                      <td><span className="badge bg-secondary">{d.room}</span></td>
                      <td>
                        <span className={`badge ${d.status === 'In OPD Chamber' ? 'bg-success' : d.status === 'In OT 1' ? 'bg-danger' : 'bg-primary'}`}>
                          {d.status}
                        </span>
                      </td>
                      <td><strong>{d.patientsToday}</strong></td>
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
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold text-dark mb-0">Bed Reservation & Discharge Operations</h6>
              <button className="btn btn-primary btn-sm" onClick={() => alert('New Admission allocated!')}>+ Admit Patient to Bed</button>
            </div>
            <div className="table-responsive">
              <table className="table table-bordered align-middle small">
                <thead className="table-light">
                  <tr>
                    <th>Ward / Category</th>
                    <th>Total Capacity</th>
                    <th>Occupied</th>
                    <th>Vacant Beds</th>
                    <th>Occupancy %</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {beds.map((b, i) => (
                    <tr key={i}>
                      <td className="fw-semibold">{b.ward}</td>
                      <td>{b.total}</td>
                      <td className="text-danger fw-bold">{b.occupied}</td>
                      <td className="text-success fw-bold">{b.available}</td>
                      <td>
                        <div className="progress" style={{ height: '8px' }}>
                          <div className="progress-bar bg-success" style={{ width: `${(b.occupied / b.total) * 100}%` }}></div>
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
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h6 className="fw-bold text-dark mb-3"><i className="bi bi-shield-check text-primary me-2"></i>Security & ABDM Audit Trail</h6>
            <div className="list-group list-group-flush small">
              <div className="list-group-item p-3">
                <div className="fw-bold text-dark">Patient Rohit Patel (MC-2026-0001) FHIR Record Access</div>
                <div className="text-muted" style={{ fontSize: '11px' }}>Accessed by Dr. Ananya Iyer at OPD-102 | Consent Artifact Verified</div>
              </div>
              <div className="list-group-item p-3">
                <div className="fw-bold text-dark">EHR Export Generated - HL7 FHIR R4</div>
                <div className="text-muted" style={{ fontSize: '11px' }}>SHA-256 signature stamped | ABDM Sandbox Gateway Handshake: 200 OK</div>
              </div>
              <div className="list-group-item p-3">
                <div className="fw-bold text-dark">Prescription Dispensed: Ashwagandha 500mg, Triphala Churna</div>
                <div className="text-muted" style={{ fontSize: '11px' }}>Pharmacy Batch #AYU-2026-B1 decrement logged</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
