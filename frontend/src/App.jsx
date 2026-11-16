import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  HeartPulse, 
  Stethoscope, 
  UserPlus, 
  Mic, 
  FileText, 
  ShieldAlert, 
  Pill, 
  Building2, 
  Activity, 
  Sparkles,
  QrCode,
  Volume2,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [queue, setQueue] = useState([]);
  const [patientData, setPatientData] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(false);

  // Voice & Intake State
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [complaintDuration, setComplaintDuration] = useState('6 months');
  const [drugAllergies, setDrugAllergies] = useState('Sulphonamides');
  const [currentMeds, setCurrentMeds] = useState('Amlodipine 5mg OD');
  const [isListening, setIsListening] = useState(false);
  const [intakeResult, setIntakeResult] = useState(null);

  useEffect(() => {
    fetchOverview();
    fetchQueue();
    fetchPatientSummary(1);
    fetchInventory();
  }, []);

  const fetchOverview = async () => {
    try {
      const res = await axios.get('/api/api/overview');
      setOverview(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchQueue = async () => {
    try {
      const res = await axios.get('/api/api/doctor/queue');
      setQueue(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchPatientSummary = async (id = 1) => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/api/patient/${id}/summary`);
      setPatientData(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchInventory = async () => {
    try {
      const res = await axios.get('/api/api/pharmacy/inventory');
      setInventory(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser. Please type directly.');
      return;
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRec();
    recognition.lang = 'en-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setChiefComplaint((prev) => (prev ? prev + ' ' + transcript : transcript));
    };
    recognition.start();
  };

  const speakQuestion = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  const submitIntake = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const payload = {
        patientProfileId: 1,
        chiefComplaint: chiefComplaint || "Severe lower back stiffness and knee discomfort",
        complaintDuration: complaintDuration,
        complaintSeverity: "Moderate (6/10)",
        hasDrugAllergies: !!drugAllergies,
        drugAllergiesDetails: drugAllergies,
        currentMedications: currentMeds,
        inputMethod: "ReactPatientPortal"
      };
      const res = await axios.post('/api/api/patient/intake', payload);
      setIntakeResult(res.data);
      fetchPatientSummary(1);
    } catch (err) {
      console.error(err);
      alert('Error submitting intake');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      {/* Top Navbar */}
      <header className="navbar navbar-expand-lg navbar-dark navbar-medicase shadow-sm py-2 px-3">
        <div className="container-fluid">
          <div className="d-flex align-items-center gap-2">
            <HeartPulse className="text-warning" size={28} />
            <span className="navbar-brand fw-bold mb-0 fs-4">MediCase</span>
            <span className="badge bg-light text-dark fw-semibold small">AIIA • Ministry of AYUSH</span>
          </div>

          <div className="d-flex gap-2">
            <button 
              className={`btn btn-sm ${activeTab === 'overview' ? 'btn-light text-dark fw-bold' : 'btn-outline-light'}`}
              onClick={() => setActiveTab('overview')}
            >
              <Building2 size={16} className="me-1 inline" /> Overview
            </button>
            <button 
              className={`btn btn-sm ${activeTab === 'doctor' ? 'btn-light text-dark fw-bold' : 'btn-outline-light'}`}
              onClick={() => setActiveTab('doctor')}
            >
              <Stethoscope size={16} className="me-1 inline" /> Doctor OPD
            </button>
            <button 
              className={`btn btn-sm ${activeTab === 'intake' ? 'btn-light text-dark fw-bold' : 'btn-outline-light'}`}
              onClick={() => setActiveTab('intake')}
            >
              <Mic size={16} className="me-1 inline" /> Voice Case Intake
            </button>
            <button 
              className={`btn btn-sm ${activeTab === 'records' ? 'btn-light text-dark fw-bold' : 'btn-outline-light'}`}
              onClick={() => setActiveTab('records')}
            >
              <FileText size={16} className="me-1 inline" /> Clinical Record & AYUSH
            </button>
            <button 
              className={`btn btn-sm ${activeTab === 'pharmacy' ? 'btn-light text-dark fw-bold' : 'btn-outline-light'}`}
              onClick={() => setActiveTab('pharmacy')}
            >
              <Pill size={16} className="me-1 inline" /> Pharmacy
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="container-fluid px-md-5 py-4 flex-grow-1">
        
        {/* TAB 1: OVERVIEW & HOSPITAL ANALYTICS */}
        {activeTab === 'overview' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h3 className="fw-bold text-dark mb-1">Hospital Clinical Dashboard</h3>
                <p className="text-secondary small mb-0">
                  {overview?.hospital?.name || "All India Institute of Ayurveda (AIIA)"} — {overview?.hospital?.city || "New Delhi"}
                </p>
              </div>
              <span className="badge bg-success-subtle text-success p-2 px-3 rounded-pill fw-semibold">
                React Frontend + C# ASP.NET Core Backend Connected
              </span>
            </div>

            {/* Stats Cards */}
            <div className="row g-3 mb-4">
              <div className="col-md-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                  <div className="text-secondary small">Total Registered Patients</div>
                  <div className="fs-2 fw-bold text-primary">{overview?.totalPatients ?? 1}</div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                  <div className="text-secondary small">OPD Consultations</div>
                  <div className="fs-2 fw-bold text-success">{overview?.totalConsultations ?? 1}</div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                  <div className="text-secondary small">Prescriptions Issued</div>
                  <div className="fs-2 fw-bold text-dark">{overview?.totalPrescriptions ?? 1}</div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                  <div className="text-secondary small">Waiting Queue</div>
                  <div className="fs-2 fw-bold text-warning">{overview?.queue ?? 1}</div>
                </div>
              </div>
            </div>

            {/* Department Wings */}
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
              <h5 className="fw-bold text-dark mb-3">Affiliated AYUSH & Clinical Departments</h5>
              <div className="row g-3">
                {overview?.hospital?.departments?.map((dept) => (
                  <div key={dept.id} className="col-md-3">
                    <div className="p-3 border rounded-3 bg-light">
                      <div className="fw-bold text-dark">{dept.name}</div>
                      <span className={`badge mt-2 ${dept.isAyushWing ? 'badge-ayush' : 'bg-secondary'}`}>
                        {dept.isAyushWing ? 'AYUSH Wing' : 'Integrative / Triage'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DOCTOR OPD QUEUE */}
        {activeTab === 'doctor' && (
          <div className="row g-4">
            <div className="col-lg-7">
              <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold text-dark mb-0">Today's OPD Patient Queue</h5>
                  <span className="badge bg-primary rounded-pill">{queue.length} Active</span>
                </div>
                <div className="table-responsive">
                  <table className="table table-hover align-middle small mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Token</th>
                        <th>Patient Name</th>
                        <th>MRN & ABHA</th>
                        <th>Priority</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {queue.map((t) => (
                        <tr key={t.id}>
                          <td><span className="badge bg-dark fs-6">{t.tokenNumber}</span></td>
                          <td>
                            <div className="fw-bold">{t.patient.fullName}</div>
                            <div className="text-muted">{t.patient.gender}, {t.patient.age} yrs</div>
                          </td>
                          <td>
                            <div className="fw-semibold text-primary">{t.patient.patientRegistrationNumber}</div>
                            <div className="text-secondary">{t.patient.abhaAddress || "N/A"}</div>
                          </td>
                          <td>
                            <span className={`badge ${t.priority === 'Emergency' ? 'badge-emergency' : 'bg-secondary'}`}>
                              {t.priority}
                            </span>
                          </td>
                          <td>
                            <button 
                              className="btn btn-primary btn-sm fw-semibold"
                              onClick={() => {
                                fetchPatientSummary(t.patient.id);
                                setActiveTab('records');
                              }}
                            >
                              Open Case
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Quick Consultation Preview */}
            <div className="col-lg-5">
              <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                <h5 className="fw-bold text-dark mb-3">Quick Clinical Preview</h5>
                {patientData ? (
                  <div>
                    <div className="p-3 bg-light rounded-3 mb-3 border">
                      <div className="fw-bold text-primary">{patientData.patient.fullName}</div>
                      <div className="small text-muted">MRN: {patientData.patient.patientRegistrationNumber} | Blood: {patientData.patient.bloodGroup}</div>
                    </div>
                    <div className="small mb-2">
                      <strong>Chief Complaint:</strong> {patientData.history?.chiefComplaint || "No active complaint"}
                    </div>
                    <div className="small mb-2">
                      <strong>Allergies:</strong> <span className="text-danger fw-semibold">{patientData.history?.drugAllergiesDetails || "None"}</span>
                    </div>
                    <div className="small mb-3">
                      <strong>Prakriti / Agni:</strong> {patientData.ayush?.prakriti || "Vata-Pitta"} / {patientData.ayush?.agni || "Mandagni"}
                    </div>
                    <button 
                      className="btn btn-outline-primary w-100 fw-bold btn-sm"
                      onClick={() => setActiveTab('records')}
                    >
                      View Comprehensive AYUSH Pariksha & Summary
                    </button>
                  </div>
                ) : (
                  <p className="text-muted small">Select a patient from the queue to view clinical summary.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: VOICE & GUIDED CASE INTAKE */}
        {activeTab === 'intake' && (
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
                <div className="text-center mb-4">
                  <span className="badge bg-primary-subtle text-primary mb-2 px-3 py-1 rounded-pill fw-semibold">
                    Voice & Multilingual Case Intake
                  </span>
                  <h3 className="fw-bold text-dark">Intelligent Patient Intake Assistant</h3>
                  <p className="text-secondary small">
                    Speak your symptoms or enter them manually. The clinical engine classifies your case and runs safety red-flag checks.
                  </p>
                </div>

                {intakeResult && (
                  <div className={`alert ${intakeResult.isEmergency ? 'alert-danger' : 'alert-success'} rounded-3 p-3 mb-4`}>
                    <div className="d-flex align-items-center gap-2 fw-bold mb-1">
                      {intakeResult.isEmergency ? <AlertTriangle size={20} /> : <CheckCircle2 size={20} />}
                      {intakeResult.isEmergency ? 'EMERGENCY RED-FLAG TRIGGERED' : 'Case History Recorded Successfully'}
                    </div>
                    <div className="small">{intakeResult.summary}</div>
                  </div>
                )}

                <form onSubmit={submitIntake}>
                  <div className="mb-4 p-3 bg-light rounded-3 border">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <label className="fw-bold text-dark small">1. Chief Complaint & Symptoms</label>
                      <button 
                        type="button" 
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => speakQuestion("What is the primary reason for your visit today?")}
                      >
                        <Volume2 size={14} className="me-1 inline" /> Listen
                      </button>
                    </div>
                    <textarea 
                      className="form-control mb-2" 
                      rows={3} 
                      value={chiefComplaint}
                      onChange={(e) => setChiefComplaint(e.target.value)}
                      placeholder="e.g. Severe knee joint stiffness, lumbar back pain, and acidity for past 6 months..."
                    />
                    <div className="d-flex justify-content-between align-items-center">
                      <button 
                        type="button" 
                        className={`btn btn-sm ${isListening ? 'btn-danger' : 'btn-primary'} fw-bold`}
                        onClick={handleVoiceInput}
                      >
                        <Mic size={14} className="me-1 inline" /> {isListening ? 'Listening... Speak Now' : 'Voice Input (Mic)'}
                      </button>
                      <span className="text-muted small">Supports English, Hindi & regional terms</span>
                    </div>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold text-secondary">Duration</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={complaintDuration} 
                        onChange={(e) => setComplaintDuration(e.target.value)} 
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold text-secondary">Drug Allergies (Critical Safety)</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={drugAllergies} 
                        onChange={(e) => setDrugAllergies(e.target.value)} 
                        placeholder="e.g. Sulphonamides, Penicillin"
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label small fw-semibold text-secondary">Current Ongoing Medications</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={currentMeds} 
                      onChange={(e) => setCurrentMeds(e.target.value)} 
                      placeholder="e.g. Amlodipine 5mg OD, Antacids"
                    />
                  </div>

                  <button type="submit" className="btn btn-primary btn-lg w-100 fw-bold shadow-sm" disabled={loading}>
                    {loading ? 'Processing Clinical Summary...' : 'Submit Case Intake & Generate AI Summary'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: COMPREHENSIVE RECORDS & AYUSH PARIKSHA */}
        {activeTab === 'records' && (
          <div>
            {patientData ? (
              <div>
                {/* Header Card */}
                <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-3">
                      {patientData.patient.qrCodeBase64 && (
                        <img 
                          src={patientData.patient.qrCodeBase64} 
                          alt="Patient QR" 
                          style={{ width: '70px', height: '70px' }} 
                          className="border rounded p-1"
                        />
                      )}
                      <div>
                        <h4 className="fw-bold text-dark mb-0">{patientData.patient.fullName}</h4>
                        <div className="text-secondary small mt-1">
                          MRN: <strong>{patientData.patient.patientRegistrationNumber}</strong> | ABHA: {patientData.patient.abhaAddress || "N/A"} | Blood: {patientData.patient.bloodGroup}
                        </div>
                      </div>
                    </div>
                    <div>
                      <a 
                        href={`/api/api/patient/${patientData.patient.id}/fhir`} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="btn btn-outline-secondary btn-sm"
                      >
                        Export FHIR R4 JSON
                      </a>
                    </div>
                  </div>
                </div>

                <div className="row g-4">
                  {/* Left: AI Clinical Summary */}
                  <div className="col-lg-6">
                    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-bold text-dark mb-0">
                          <Sparkles size={18} className="me-2 text-primary inline" /> AI Structured Clinical Summary
                        </h5>
                        <span className="badge bg-secondary">{patientData.summary?.status || "Draft"}</span>
                      </div>

                      <div className="p-3 bg-light rounded-3 mb-3 border small">
                        <strong>Executive Impression:</strong> {patientData.summary?.executiveSummary}
                      </div>

                      <div className="small mb-3">
                        <strong className="text-secondary">HPI NARRATIVE:</strong>
                        <p className="mb-0 text-dark">{patientData.summary?.hpiNarrative}</p>
                      </div>

                      <div className="small mb-3">
                        <strong className="text-secondary">MEDICATIONS & ALLERGIES:</strong>
                        <p className="mb-0 text-dark">{patientData.summary?.medicationsAndAllergies}</p>
                      </div>

                      {patientData.summary?.summaryHindi && (
                        <div className="p-2 bg-light rounded small text-secondary border">
                          <strong>हिंदी सारांश:</strong> {patientData.summary.summaryHindi}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: AYUSH Pariksha */}
                  <div className="col-lg-6">
                    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                      <h5 className="fw-bold text-dark mb-3">
                        <Activity size={18} className="me-2 text-warning inline" /> AYUSH Specialized Pariksha (AIIA)
                      </h5>

                      <div className="row g-2 small mb-3">
                        <div className="col-6 p-2 bg-light rounded border">
                          <strong>Prakriti:</strong> {patientData.ayush?.prakriti || "Vata-Pitta"}
                        </div>
                        <div className="col-6 p-2 bg-light rounded border">
                          <strong>Vikriti:</strong> {patientData.ayush?.vikriti || "Vata-Kapha with Ama"}
                        </div>
                        <div className="col-6 p-2 bg-light rounded border">
                          <strong>Agni (Fire):</strong> {patientData.ayush?.agni || "Mandagni"}
                        </div>
                        <div className="col-6 p-2 bg-light rounded border">
                          <strong>Koshtha:</strong> {patientData.ayush?.koshtha || "Krura (Hard)"}
                        </div>
                      </div>

                      <div className="small mb-2">
                        <strong>Nadi Pariksha:</strong> {patientData.ayush?.nadiPariksha || "Vata-Kapha Pradhana"}
                      </div>
                      <div className="small mb-2">
                        <strong>Jihva (Tongue):</strong> {patientData.ayush?.jihvaPariksha || "Sama (White coated with Ama)"}
                      </div>
                      <div className="small mb-3">
                        <strong>Chikitsa Sutra (Line of Treatment):</strong> {patientData.ayush?.chikitsaSutra || "Deepana-Pachana followed by Snehana and Swedana"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-muted">Loading clinical records...</p>
            )}
          </div>
        )}

        {/* TAB 5: PHARMACY INVENTORY */}
        {activeTab === 'pharmacy' && (
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h5 className="fw-bold text-dark mb-3">Aushadha & Pharmacy Inventory Management</h5>
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Medicine Formulation</th>
                    <th>Botanical / Generic Name</th>
                    <th>Category</th>
                    <th>Form</th>
                    <th>Current Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((m) => (
                    <tr key={m.id}>
                      <td className="fw-bold text-dark">{m.name}</td>
                      <td className="text-muted">{m.genericOrBotanicalName}</td>
                      <td><span className="badge bg-light text-dark border">{m.category}</span></td>
                      <td>{m.dosageForm}</td>
                      <td className="fw-bold">{m.currentStockQuantity} units</td>
                      <td>
                        <span className={`badge ${m.isLowStock ? 'bg-danger' : 'bg-success-subtle text-success'}`}>
                          {m.isLowStock ? 'Low Stock' : 'Adequate'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-top py-3 text-center text-muted small mt-auto">
        <strong>MediCase</strong> — Digital Patient Case-Taking Platform | Ministry of AYUSH & AIIA New Delhi | Built with React & C# ASP.NET Core
      </footer>
    </div>
  );
}
