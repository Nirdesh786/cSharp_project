import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import VitalsBmiCalculator from '../../components/VitalsBmiCalculator';
import PatientTimeline from '../../components/PatientTimeline';
import ClinicalEncounterModal from '../../components/ClinicalEncounterModal';
import DoctorAnalyticsCharts from '../../components/DoctorAnalyticsCharts';
import DoctorRegisterPatientModal from '../../components/DoctorRegisterPatientModal';
import OnlinePrescriptionBuilder from '../../components/OnlinePrescriptionBuilder';

export default function DoctorPortal() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(1);
  const [patientDetails, setPatientDetails] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState('queue'); // 'queue', 'online-rx', 'register-patient', 'encounter', 'vitals', 'timeline', 'analytics', 'ot', 'tele'

  // OT state
  const [otBookings, setOtBookings] = useState([
    { id: 1, patient: 'Rohit Patel', procedure: 'Surgical Ligation & Wound Care', theatre: 'OT-1 (Surgery Wing)', date: '2026-11-30', time: '10:00 AM', surgeon: 'Dr. Vikram Singh', status: 'Scheduled' },
    { id: 2, patient: 'Anita Sharma', procedure: 'Therapeutic Detox & Cleansing Procedure', theatre: 'OT-2 (Detoxification & Rejuvenation)', date: '2026-12-02', time: '11:30 AM', surgeon: 'Dr. Ananya Iyer', status: 'Confirmed' }
  ]);
  const [otPatient, setOtPatient] = useState('Rohit Patel (MC-2026-0001)');
  const [otTheatre, setOtTheatre] = useState('OT-1 (Surgery Wing)');
  const [otProcedure, setOtProcedure] = useState('');
  const [otDate, setOtDate] = useState('');
  const [otTime, setOtTime] = useState('');

  useEffect(() => {
    fetchQueue();
    loadPatientData(1);
  }, []);

  const fetchQueue = async () => {
    try {
      const res = await axios.get('/api/api/doctor/queue');
      setQueue(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadPatientData = async (id) => {
    try {
      const res = await axios.get(`/api/api/patient/${id}/summary`);
      setPatientDetails(res.data);
      setSelectedPatient(id);
    } catch (e) {
      console.error(e);
    }
  };

  const handleBookOt = (e) => {
    e.preventDefault();
    if (!otProcedure || !otDate || !otTime) return;
    const newBooking = {
      id: Date.now(),
      patient: otPatient,
      procedure: otProcedure,
      theatre: otTheatre,
      date: otDate,
      time: otTime,
      surgeon: user?.fullName || 'Dr. Ananya Iyer',
      status: 'Scheduled'
    };
    setOtBookings([newBooking, ...otBookings]);
    setOtProcedure('');
    alert('Operation Theatre reserved successfully!');
  };

  const downloadPdf = (patientId) => {
    window.open(`/api/api/patient/${patientId || 1}/casesheet/pdf`, '_blank');
  };

  const navItems = [
    { id: 'queue', label: 'OPD Queue & Case View', icon: 'bi-people-fill' },
    { id: 'online-rx', label: 'Online Prescription (Rx)', icon: 'bi-capsule-pill' },
    { id: 'register-patient', label: 'Register Walk-In Patient', icon: 'bi-person-plus-fill' },
    { id: 'encounter', label: 'Clinical Case-Taking', icon: 'bi-journal-medical' },
    { id: 'vitals', label: 'Vitals & BMI Engine', icon: 'bi-activity' },
    { id: 'timeline', label: 'Patient Longitudinal EHR', icon: 'bi-clock-history' },
    { id: 'analytics', label: 'Clinical Graphs & Charts', icon: 'bi-graph-up-arrow' },
    { id: 'ot', label: 'Operation Theatre (OT)', icon: 'bi-heart-pulse-fill' },
    { id: 'tele', label: 'Virtual Telemedicine', icon: 'bi-camera-video-fill' }
  ];

  return (
    <div className="d-flex min-vh-100" style={{ background: '#f8fafc' }}>
      {/* Modern Sidebar */}
      <div 
        className="mc-sidebar d-flex flex-column shadow-sm"
        style={{ width: '270px', minHeight: '100vh', position: 'sticky', top: 0, zIndex: 100 }}
      >
        {/* Brand Header */}
        <div className="p-3 border-bottom d-flex align-items-center gap-3" style={{ background: '#059669' }}>
          <div className="rounded-3 bg-white p-2 d-flex align-items-center justify-content-center shadow-sm" style={{ width: 42, height: 42 }}>
            <i className="bi bi-hospital-fill text-success fs-4"></i>
          </div>
          <div>
            <div className="text-white fw-bold brand-font fs-5 lh-1">MediCase</div>
            <div className="text-white-50 small mt-1" style={{ fontSize: '11px', letterSpacing: '0.05em' }}>CLINICIAN OPD DESK</div>
          </div>
        </div>

        {/* Doctor Profile Banner */}
        <div className="p-3 border-bottom bg-light">
          <div className="d-flex align-items-center gap-3">
            <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center fw-bold shadow-sm" style={{ width: 44, height: 44, fontSize: 16 }}>
              {user?.fullName?.[0] || 'D'}
            </div>
            <div className="overflow-hidden">
              <div className="fw-bold small text-dark text-truncate">{user?.fullName || 'Dr. Ananya Iyer'}</div>
              <div className="text-success fw-semibold" style={{ fontSize: '11px' }}>MD (Ayu), General Medicine</div>
              <div className="text-muted" style={{ fontSize: '10.5px' }}>Chamber OPD-102 • AIIA Delhi</div>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <div className="p-3 flex-grow-1 overflow-auto">
          <div className="small text-uppercase fw-bold text-muted px-2 mb-2" style={{ fontSize: '10px', letterSpacing: '0.08em' }}>
            Clinical Workspace
          </div>
          {navItems.map(item => (
            <button 
              key={item.id} 
              className={`mc-nav-link w-100 border-0 ${activeSubTab === item.id ? 'active-doctor' : ''}`}
              onClick={() => setActiveSubTab(item.id)}
            >
              <i className={`bi ${item.icon} fs-5`}></i>
              <span className="text-truncate">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Bottom Status & Logout */}
        <div className="p-3 border-top bg-white">
          <div className="d-flex align-items-center justify-content-between p-2 rounded-3 bg-light border mb-2 small">
            <span className="text-muted">Doctor OPD Status</span>
            <span className="badge bg-success-subtle text-success fw-bold badge-live-pulse">Active On-Duty</span>
          </div>
          <button className="btn btn-outline-danger btn-sm w-100 fw-semibold rounded-3 py-2" onClick={() => { logout(); navigate('/login'); }}>
            <i className="bi bi-box-arrow-right me-2"></i>Sign Out
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-grow-1 p-4 p-md-5 overflow-auto">
        {/* Top Header Bar */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pb-3 border-bottom">
          <div>
            <h3 className="fw-bold text-dark mb-1">
              Clinician Dashboard & OPD Console
            </h3>
            <p className="text-muted small mb-0">
              Department of General Medicine & Integrative Care · All India Institute of Ayurveda
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2 mt-3 mt-md-0">
            <button className="btn btn-outline-success btn-sm fw-semibold rounded-pill px-3" onClick={() => setActiveSubTab('register-patient')}>
              <i className="bi bi-person-plus-fill me-1"></i>+ Register Walk-In
            </button>
            <button className="btn btn-primary btn-sm fw-semibold rounded-pill px-3" onClick={() => setActiveSubTab('online-rx')}>
              <i className="bi bi-capsule-pill me-1"></i>+ Write Prescription
            </button>
            <button className="btn btn-danger btn-sm fw-bold rounded-pill px-3" onClick={() => downloadPdf(selectedPatient)}>
              <i className="bi bi-file-earmark-pdf-fill me-1"></i>Export Case Sheet
            </button>
          </div>
        </div>

        {/* SUBTAB 1: Patient Queue & Overview */}
        {activeSubTab === 'queue' && (
          <div className="row g-4">
            {/* Queue List */}
            <div className="col-lg-5">
              <div className="mc-card p-4 mb-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h6 className="fw-bold mb-0 text-dark"><i className="bi bi-people-fill text-success me-2"></i>Waiting OPD Queue</h6>
                    <span className="text-muted small">Real-time token prioritization</span>
                  </div>
                  <span className="badge bg-success rounded-pill px-3 py-2 fw-bold">{queue.length} In Line</span>
                </div>

                <div className="list-group list-group-flush">
                  {queue.map(q => (
                    <div 
                      key={q.id} 
                      className={`list-group-item p-3 rounded-3 mb-2 border mc-card-interactive ${selectedPatient === q.patient.id ? 'border-success bg-success-subtle shadow-sm' : ''}`}
                      onClick={() => loadPatientData(q.patient.id)} 
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <div className="d-flex align-items-center gap-2">
                            <span className="badge bg-dark px-2 py-1 fs-6">{q.tokenNumber}</span>
                            <strong className="text-dark fs-6">{q.patient.fullName}</strong>
                          </div>
                          <div className="text-muted small mt-1">
                            MRN: <strong className="text-primary">{q.patient.patientRegistrationNumber}</strong> • {q.patient.gender}, {q.patient.age} yrs
                          </div>
                          {q.reason && (
                            <div className="text-secondary small mt-1 fst-italic">
                              "{q.reason}"
                            </div>
                          )}
                        </div>
                        <span className={`badge ${q.priority === 'Emergency' ? 'badge-emergency' : 'bg-primary'} px-3 py-1 rounded-pill`}>
                          {q.priority}
                        </span>
                      </div>
                    </div>
                  ))}
                  {queue.length === 0 && (
                    <div className="text-center py-4 text-muted small">No active patients waiting in queue.</div>
                  )}
                </div>
              </div>

              {/* Bed Availability info */}
              <div className="mc-card p-4 bg-white">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="fw-bold small text-dark mb-0"><i className="bi bi-hospital me-2 text-info"></i>Live In-Patient Bed Allocation</h6>
                  <span className="badge bg-success-subtle text-success small">60% Occupied</span>
                </div>
                <div className="row g-2 mt-2 text-center small">
                  <div className="col-4 p-2 bg-light rounded border">
                    <div className="text-muted" style={{ fontSize: '11px' }}>General Ward</div>
                    <strong className="text-success fs-6">8 Free</strong>
                  </div>
                  <div className="col-4 p-2 bg-light rounded border">
                    <div className="text-muted" style={{ fontSize: '11px' }}>Detox & Wellness</div>
                    <strong className="text-success fs-6">3 Free</strong>
                  </div>
                  <div className="col-4 p-2 bg-light rounded border">
                    <div className="text-muted" style={{ fontSize: '11px' }}>ICU & Emergency</div>
                    <strong className="text-danger fs-6">1 Free</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Selected Patient File */}
            <div className="col-lg-7">
              {patientDetails ? (
                <div className="mc-card p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3 border-bottom pb-3">
                    <div>
                      <div className="d-flex align-items-center gap-2">
                        <h4 className="fw-bold text-dark mb-0">{patientDetails.patient?.fullName}</h4>
                        <span className="badge bg-primary-subtle text-primary fw-semibold">{patientDetails.patient?.patientRegistrationNumber}</span>
                      </div>
                      <div className="small text-muted mt-1">
                        Age: <strong>{patientDetails.patient?.age || 38} yrs</strong> • Gender: <strong>{patientDetails.patient?.gender}</strong> • Blood: <strong className="text-danger">{patientDetails.patient?.bloodGroup}</strong> • ABHA: <strong>{patientDetails.patient?.abhaAddress || 'Not linked'}</strong>
                      </div>
                    </div>
                    <div className="d-flex gap-2">
                      <button className="btn btn-outline-danger btn-sm fw-bold" onClick={() => downloadPdf(selectedPatient)}>
                        <i className="bi bi-file-earmark-pdf-fill me-1"></i>Official PDF
                      </button>
                      <button className="btn btn-success btn-sm fw-bold" onClick={() => setActiveSubTab('encounter')}>
                        <i className="bi bi-pencil-square me-1"></i>Examine Case
                      </button>
                    </div>
                  </div>

                  {/* Allergy Alert Banner */}
                  {patientDetails.history?.drugAllergiesDetails && (
                    <div className="alert alert-danger d-flex align-items-center gap-2 py-2 mb-3 small">
                      <i className="bi bi-shield-fill-exclamation fs-5"></i>
                      <span><strong>PATIENT ALLERGY ALERT:</strong> {patientDetails.history?.drugAllergiesDetails}</span>
                    </div>
                  )}

                  {/* Vitals Summary Strip */}
                  <div className="p-3 bg-light rounded-3 mb-3 border">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fw-bold small text-dark"><i className="bi bi-activity text-primary me-1"></i>Latest Vitals Recording</span>
                      <button className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold" onClick={() => setActiveSubTab('vitals')}>
                        Open Vitals & BMI Engine →
                      </button>
                    </div>
                    <div className="row g-2 small text-center">
                      <div className="col-3 p-2 border rounded bg-white">
                        <span className="text-muted d-block" style={{ fontSize: '11px' }}>BP</span>
                        <strong className="text-dark">120/80 mmHg</strong>
                      </div>
                      <div className="col-3 p-2 border rounded bg-white">
                        <span className="text-muted d-block" style={{ fontSize: '11px' }}>Pulse</span>
                        <strong className="text-success">72 bpm</strong>
                      </div>
                      <div className="col-3 p-2 border rounded bg-white">
                        <span className="text-muted d-block" style={{ fontSize: '11px' }}>Temp</span>
                        <strong className="text-warning">98.4 °F</strong>
                      </div>
                      <div className="col-3 p-2 border rounded bg-white">
                        <span className="text-muted d-block" style={{ fontSize: '11px' }}>BMI</span>
                        <strong className="text-primary">23.5 kg/m²</strong>
                      </div>
                    </div>
                  </div>

                  {/* Chief Complaint */}
                  <div className="card bg-light border-0 rounded-3 p-3 mb-3">
                    <div className="fw-bold small text-dark mb-1">Chief Presenting Complaints & Symptoms:</div>
                    <p className="small mb-1 text-secondary">
                      {patientDetails.history?.chiefComplaint || 'Persistent joint pain and morning lumbar back stiffness for past 6 months.'}
                    </p>
                    <div className="text-muted small">Duration: <strong>{patientDetails.history?.complaintDuration || '6 months'}</strong> • Severity: <strong>{patientDetails.history?.complaintSeverity || 'Moderate (6/10)'}</strong></div>
                  </div>

                  {/* AYUSH Examination Recap */}
                  <div className="row g-2 mb-3 small">
                    <div className="col-md-6 p-2 bg-success-subtle rounded border">
                      <strong>Prakriti:</strong> {patientDetails.ayush?.prakriti || 'Vata-Pitta'}
                    </div>
                    <div className="col-md-6 p-2 bg-success-subtle rounded border">
                      <strong>Agni (Digestive Fire):</strong> {patientDetails.ayush?.agni || 'Mandagni'}
                    </div>
                    <div className="col-md-12 p-2 bg-warning-subtle rounded border">
                      <strong>Chikitsa Sutra (Line of Cure):</strong> {patientDetails.ayush?.chikitsaSutra || 'Deepana-Pachana followed by Snehana and Swedana'}
                    </div>
                  </div>

                  {/* Action Bar */}
                  <div className="d-flex flex-wrap gap-2 pt-3 border-top">
                    <button className="btn btn-primary btn-sm fw-bold px-3 py-2 rounded-3" onClick={() => setActiveSubTab('encounter')}>
                      <i className="bi bi-journal-check me-1"></i>Open Case Form
                    </button>
                    <button className="btn btn-success btn-sm fw-bold px-3 py-2 rounded-3" onClick={() => setActiveSubTab('online-rx')}>
                      <i className="bi bi-capsule-pill me-1"></i>Issue e-Prescription
                    </button>
                    <button className="btn btn-outline-primary btn-sm fw-semibold px-3 py-2 rounded-3" onClick={() => setActiveSubTab('timeline')}>
                      <i className="bi bi-clock-history me-1"></i>View Longitudinal EHR
                    </button>
                    <button className="btn btn-outline-danger btn-sm fw-semibold px-3 py-2 rounded-3" onClick={() => setActiveSubTab('ot')}>
                      <i className="bi bi-scissors me-1"></i>Schedule OT Procedure
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mc-card p-5 text-center text-muted">
                  <i className="bi bi-person-badge fs-1 text-secondary mb-2 d-block"></i>
                  Select a patient from the active OPD queue to view clinical records
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBTAB: Online Digital Prescription Generator */}
        {activeSubTab === 'online-rx' && (
          <div>
            <OnlinePrescriptionBuilder 
              selectedPatientId={selectedPatient}
              onPrescriptionCreated={() => {
                fetchQueue();
                loadPatientData(selectedPatient);
              }}
            />
          </div>
        )}

        {/* SUBTAB: Doctor Direct Register New Patient */}
        {activeSubTab === 'register-patient' && (
          <div>
            <DoctorRegisterPatientModal 
              onPatientCreated={(res) => {
                fetchQueue();
                if (res.patientId) {
                  loadPatientData(res.patientId);
                }
              }}
            />
          </div>
        )}

        {/* SUBTAB: Clinical Graphs & Analytics */}
        {activeSubTab === 'analytics' && (
          <div>
            <DoctorAnalyticsCharts />
          </div>
        )}

        {/* SUBTAB: Clinical Case-Taking & Prescription */}
        {activeSubTab === 'encounter' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Comprehensive Case-Taking & Clinical Examination</h5>
              <button className="btn btn-danger btn-sm fw-bold" onClick={() => downloadPdf(selectedPatient)}>
                <i className="bi bi-file-earmark-pdf-fill me-1"></i>Export Clinical PDF Sheet
              </button>
            </div>
            <ClinicalEncounterModal 
              patientId={selectedPatient} 
              patientName={patientDetails?.patient?.fullName}
              patientCode={patientDetails?.patient?.patientRegistrationNumber}
              onSaved={() => {
                loadPatientData(selectedPatient);
                setActiveSubTab('queue');
              }}
            />
          </div>
        )}

        {/* SUBTAB: Dynamic Vitals & BMI */}
        {activeSubTab === 'vitals' && (
          <div>
            <VitalsBmiCalculator patientId={selectedPatient} />
          </div>
        )}

        {/* SUBTAB: Longitudinal Timeline */}
        {activeSubTab === 'timeline' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Patient Longitudinal History & Past Encounters</h5>
              <button className="btn btn-outline-danger btn-sm" onClick={() => downloadPdf(selectedPatient)}>
                <i className="bi bi-file-earmark-pdf me-1"></i>Download Case PDF
              </button>
            </div>
            <PatientTimeline patientId={selectedPatient} />
          </div>
        )}

        {/* SUBTAB: Operation Theatre (OT) */}
        {activeSubTab === 'ot' && (
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="mc-card p-4">
                <h6 className="fw-bold mb-3"><i className="bi bi-calendar-check text-danger me-2"></i>Book Operation Theatre (OT)</h6>
                <form onSubmit={handleBookOt}>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Patient</label>
                    <select className="form-select" value={otPatient} onChange={e => setOtPatient(e.target.value)}>
                      <option>Rohit Patel (MC-2026-0001)</option>
                      <option>Anita Sharma (MC-2026-0002)</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Select Theatre</label>
                    <select className="form-select" value={otTheatre} onChange={e => setOtTheatre(e.target.value)}>
                      <option>OT-1 (Surgery & Wound Care)</option>
                      <option>OT-2 (Detoxification & Specialized Rejuvenation)</option>
                      <option>OT-3 (Emergency / Minor Procedures)</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Procedure Name</label>
                    <input className="form-control" placeholder="e.g. Surgical debridement, therapeutic cleansing..." value={otProcedure} onChange={e => setOtProcedure(e.target.value)} required />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Date</label>
                      <input type="date" className="form-control" value={otDate} onChange={e => setOtDate(e.target.value)} required />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Time Slot</label>
                      <input type="time" className="form-control" value={otTime} onChange={e => setOtTime(e.target.value)} required />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-danger w-100 fw-bold py-2 rounded-3">
                    <i className="bi bi-plus-circle me-1"></i>Confirm OT Reservation
                  </button>
                </form>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="mc-card p-4">
                <h6 className="fw-bold mb-3"><i className="bi bi-clock-history text-primary me-2"></i>Live Operation Theatre Schedule</h6>
                <div className="table-responsive">
                  <table className="table table-hover align-middle small">
                    <thead className="table-light">
                      <tr>
                        <th>Theatre</th>
                        <th>Patient</th>
                        <th>Procedure</th>
                        <th>Date & Time</th>
                        <th>Surgeon</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {otBookings.map(b => (
                        <tr key={b.id}>
                          <td><span className="badge bg-secondary">{b.theatre.split(' ')[0]}</span></td>
                          <td className="fw-semibold">{b.patient}</td>
                          <td>{b.procedure}</td>
                          <td>{b.date} {b.time}</td>
                          <td>{b.surgeon}</td>
                          <td><span className="badge bg-success">{b.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB: Teleconsultation */}
        {activeSubTab === 'tele' && (
          <div className="mc-card p-5 text-center">
            <div className="rounded-circle bg-success-subtle text-success d-inline-flex p-3 mb-3">
              <i className="bi bi-camera-video display-4"></i>
            </div>
            <h4 className="fw-bold text-dark">Clinician Telemedicine Video Console</h4>
            <p className="text-muted small">You have 1 patient waiting in the secure encrypted consultation room: <strong>Rohit Patel (T-004)</strong>.</p>
            <div>
              <button className="btn btn-success fw-bold px-4 py-2 rounded-pill shadow-sm" onClick={() => alert('Starting secure encrypted video session with patient room...')}>
                <i className="bi bi-play-circle-fill me-2"></i>Connect Patient Video Room
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
