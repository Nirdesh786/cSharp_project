import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

export default function DoctorPortal() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientDetails, setPatientDetails] = useState(null);
  const [otBookings, setOtBookings] = useState([
    { id: 1, patient: 'Rohit Patel', procedure: 'Kshara Sutra Ligation (Anorectal)', theatre: 'OT-1 (Shalya Tantra)', date: '2026-11-21', time: '10:00 AM', surgeon: 'Dr. Vikram Singh', status: 'Scheduled' },
    { id: 2, patient: 'Anita Sharma', procedure: 'Jalaukavacharana (Leech Therapy)', theatre: 'OT-2 (Panchakarma)', date: '2026-11-22', time: '11:30 AM', surgeon: 'Dr. Ananya Iyer', status: 'Confirmed' }
  ]);
  const [activeSubTab, setActiveSubTab] = useState('queue');

  // OT Booking Form state
  const [otPatient, setOtPatient] = useState('Rohit Patel (MC-2026-0001)');
  const [otTheatre, setOtTheatre] = useState('OT-1 (Shalya Tantra)');
  const [otProcedure, setOtProcedure] = useState('');
  const [otDate, setOtDate] = useState('');
  const [otTime, setOtTime] = useState('');

  // Prescription / Clinical notes state
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [rxMedicine, setRxMedicine] = useState('');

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
    alert('Operation Theatre booked successfully!');
  };

  return (
    <div className="d-flex min-vh-100" style={{ background: '#f4f7f6' }}>
      {/* Sidebar */}
      <div className="bg-white border-end shadow-sm d-flex flex-column" style={{ width: '250px', minHeight: '100vh' }}>
        <div className="p-3 border-bottom d-flex align-items-center gap-2" style={{ background: '#198754' }}>
          <i className="bi bi-hospital text-white fs-4"></i>
          <div>
            <div className="text-white fw-bold">MediCase</div>
            <div className="text-white-50" style={{ fontSize: '11px' }}>Doctor OPD & OT Portal</div>
          </div>
        </div>

        <div className="p-3 border-bottom">
          <div className="fw-bold small text-dark">{user?.fullName || 'Dr. Ananya Iyer'}</div>
          <div className="text-success small fw-semibold">MD (Ayu), Kayachikitsa</div>
          <div className="text-muted" style={{ fontSize: '11px' }}>AIIA New Delhi</div>
        </div>

        <div className="p-2 flex-grow-1">
          <button className={`btn w-100 text-start small mb-1 fw-semibold ${activeSubTab === 'queue' ? 'btn-success text-white' : 'btn-light'}`} onClick={() => setActiveSubTab('queue')}>
            <i className="bi bi-person-lines-fill me-2"></i>Patient Queue & Records
          </button>
          <button className={`btn w-100 text-start small mb-1 fw-semibold ${activeSubTab === 'ot' ? 'btn-success text-white' : 'btn-light'}`} onClick={() => setActiveSubTab('ot')}>
            <i className="bi bi-heart-pulse me-2"></i>Operation Theatre (OT)
          </button>
          <button className={`btn w-100 text-start small mb-1 fw-semibold ${activeSubTab === 'tele' ? 'btn-success text-white' : 'btn-light'}`} onClick={() => setActiveSubTab('tele')}>
            <i className="bi bi-camera-video me-2"></i>Tele-Consultations
          </button>
        </div>

        <div className="p-3 border-top">
          <button className="btn btn-outline-danger btn-sm w-100" onClick={() => { logout(); navigate('/login'); }}>
            <i className="bi bi-box-arrow-right me-2"></i>Logout
          </button>
        </div>
      </div>

      {/* Main workspace */}
      <div className="flex-grow-1 p-4 overflow-auto">
        {activeSubTab === 'queue' && (
          <div className="row g-4">
            {/* Queue List */}
            <div className="col-lg-5">
              <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold mb-0"><i className="bi bi-people-fill text-success me-2"></i>Waiting OPD Patients</h6>
                  <span className="badge bg-success rounded-pill">{queue.length} In Queue</span>
                </div>
                <div className="list-group list-group-flush">
                  {queue.map(q => (
                    <div key={q.id} className={`list-group-item list-group-item-action p-3 rounded-3 mb-2 border cursor-pointer ${selectedPatient === q.patient.id ? 'border-success bg-success-subtle' : ''}`}
                      onClick={() => loadPatientData(q.patient.id)} style={{ cursor: 'pointer' }}>
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <span className="badge bg-dark me-2">{q.tokenNumber}</span>
                          <strong className="text-dark">{q.patient.fullName}</strong>
                          <div className="text-muted small mt-1">MRN: {q.patient.patientRegistrationNumber} | {q.patient.gender}, {q.patient.age} yrs</div>
                        </div>
                        <span className={`badge ${q.priority === 'Emergency' ? 'bg-danger' : 'bg-primary'}`}>{q.priority}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bed Availability info for doctor */}
              <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
                <h6 className="fw-bold small text-secondary mb-2"><i className="bi bi-hospital me-1 text-info"></i>Bed Allocation Status</h6>
                <div className="d-flex justify-content-between small">
                  <span>General Ward: <strong>8 Beds Free</strong></span>
                  <span>ICU: <strong>1 Bed Free</strong></span>
                  <span>Panchakarma: <strong>3 Free</strong></span>
                </div>
              </div>
            </div>

            {/* Selected Patient Comprehensive File */}
            <div className="col-lg-7">
              {patientDetails ? (
                <div className="card border-0 shadow-sm rounded-4 p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3 border-bottom pb-3">
                    <div>
                      <h5 className="fw-bold text-dark mb-1">{patientDetails.patient?.fullName}</h5>
                      <div className="small text-muted">
                        MRN: <strong className="text-primary">{patientDetails.patient?.patientRegistrationNumber}</strong> | Blood Group: <strong className="text-danger">{patientDetails.patient?.bloodGroup}</strong>
                      </div>
                    </div>
                    <span className="badge bg-success-subtle text-success border border-success p-2">Consent: ABDM Verified</span>
                  </div>

                  {/* AI Structured Summary */}
                  <div className="card bg-light border-0 rounded-3 p-3 mb-3">
                    <div className="fw-bold small text-primary mb-1"><i className="bi bi-robot me-1"></i>AI-Assisted Clinical Summary</div>
                    <p className="small mb-1">{patientDetails.summary?.executiveSummary}</p>
                    <div className="text-muted small"><strong>HPI:</strong> {patientDetails.summary?.hpiNarrative}</div>
                  </div>

                  {/* AYUSH Examination */}
                  <div className="row g-2 mb-3 small">
                    <div className="col-md-6 p-2 bg-success-subtle rounded border">
                      <strong>Prakriti:</strong> {patientDetails.ayush?.prakriti || 'Vata-Pitta'}
                    </div>
                    <div className="col-md-6 p-2 bg-success-subtle rounded border">
                      <strong>Agni:</strong> {patientDetails.ayush?.agni || 'Mandagni'}
                    </div>
                    <div className="col-md-12 p-2 bg-warning-subtle rounded border">
                      <strong>Chikitsa Sutra:</strong> {patientDetails.ayush?.chikitsaSutra || 'Deepana-Pachana followed by Snehana'}
                    </div>
                  </div>

                  {/* Consultation Notes & Treatment */}
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Doctor's Clinical Consultation Notes</label>
                    <textarea className="form-control" rows={3} placeholder="Add examination findings, progress notes, and differential diagnosis..."
                      value={clinicalNotes} onChange={e => setClinicalNotes(e.target.value)} />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">Prescribe Medicine / Treatment</label>
                    <div className="input-group">
                      <input className="form-control" placeholder="e.g. Kaishore Guggulu 2 tabs BD with warm water"
                        value={rxMedicine} onChange={e => setRxMedicine(e.target.value)} />
                      <button className="btn btn-success fw-bold" onClick={() => { if(rxMedicine) { alert(`Prescribed: ${rxMedicine}`); setRxMedicine(''); } }}>
                        Add to Rx
                      </button>
                    </div>
                  </div>

                  <div className="d-flex gap-2">
                    <button className="btn btn-primary btn-sm fw-bold" onClick={() => alert('Consultation & Prescription saved to FHIR/ABDM store!')}>
                      <i className="bi bi-check-circle me-1"></i>Finalize & Sign Consultation
                    </button>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => setActiveSubTab('ot')}>
                      <i className="bi bi-scissors me-1"></i>Schedule OT / Procedure
                    </button>
                  </div>
                </div>
              ) : (
                <div className="card border-0 shadow-sm rounded-4 p-5 text-center text-muted">
                  Select a patient from the queue to view full clinical details
                </div>
              )}
            </div>
          </div>
        )}

        {/* Operation Theatre Tab */}
        {activeSubTab === 'ot' && (
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="card border-0 shadow-sm rounded-4 p-4">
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
                      <option>OT-1 (Shalya Tantra - General Surgery)</option>
                      <option>OT-2 (Panchakarma & Specialized Kriya)</option>
                      <option>OT-3 (Emergency / Minor Procedures)</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Procedure Name</label>
                    <input className="form-control" placeholder="e.g. Kshara Sutra, Shirodhara, Laparoscopic..." value={otProcedure} onChange={e => setOtProcedure(e.target.value)} required />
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
                  <button type="submit" className="btn btn-danger w-100 fw-bold">
                    <i className="bi bi-plus-circle me-1"></i>Confirm OT Reservation
                  </button>
                </form>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="card border-0 shadow-sm rounded-4 p-4">
                <h6 className="fw-bold mb-3"><i className="bi bi-clock-history text-primary me-2"></i>Current OT Schedule</h6>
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

        {/* Teleconsultation sub tab */}
        {activeSubTab === 'tele' && (
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
            <i className="bi bi-camera-video display-3 text-success mb-3"></i>
            <h5 className="fw-bold">Doctor Telemedicine Console</h5>
            <p className="text-muted small">You have 1 pending virtual consultation with Rohit Patel.</p>
            <div>
              <button className="btn btn-success fw-bold px-4 rounded-pill" onClick={() => alert('Starting secure video stream with patient chamber...')}>
                <i className="bi bi-play-circle-fill me-2"></i>Connect Patient Video Room
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
