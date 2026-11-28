import React, { useEffect, useState } from 'react';
import PatientTimeline from '../../components/PatientTimeline';

export default function MyHistory() {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch('/api/api/patient/1/summary', { credentials: 'include' })
      .then(r => r.json()).then(setData).catch(() => {});
  }, []);

  return (
    <div className="p-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div className="d-flex align-items-center gap-2">
          <i className="bi bi-file-medical text-primary fs-4"></i>
          <div>
            <h5 className="fw-bold mb-0">My Health History</h5>
            <div className="text-muted small">Complete medical history, AYUSH assessment & timeline</div>
          </div>
        </div>
        <button className="btn btn-outline-danger btn-sm fw-bold" onClick={() => window.open('/api/api/patient/1/casesheet/pdf', '_blank')}>
          <i className="bi bi-file-earmark-pdf-fill me-1"></i>Download Official PDF Case Sheet
        </button>
      </div>

      {data ? (
        <div className="row g-4">
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-4 p-4">
              <h6 className="fw-bold mb-3"><i className="bi bi-person-vcard me-2 text-primary"></i>Patient Details</h6>
              <table className="table table-sm table-borderless small mb-0">
                <tbody>
                  <tr><td className="text-muted">Name</td><td className="fw-semibold">{data.patient?.fullName}</td></tr>
                  <tr><td className="text-muted">MRN</td><td className="fw-semibold text-primary">{data.patient?.patientRegistrationNumber}</td></tr>
                  <tr><td className="text-muted">Blood Group</td><td className="fw-semibold text-danger">{data.patient?.bloodGroup}</td></tr>
                  <tr><td className="text-muted">ABHA ID</td><td>{data.patient?.abhaAddress || 'Not linked'}</td></tr>
                </tbody>
              </table>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4 mt-3">
              <h6 className="fw-bold mb-3"><i className="bi bi-clipboard2-pulse me-2 text-warning"></i>Chief Complaint</h6>
              <p className="small text-dark mb-2">{data.history?.chiefComplaint || 'Not recorded'}</p>
              <div className="row g-2 small">
                <div className="col-6 p-2 bg-light rounded border"><strong>Duration:</strong> {data.history?.complaintDuration || 'N/A'}</div>
                <div className="col-6 p-2 bg-light rounded border"><strong>Severity:</strong> {data.history?.complaintSeverity || 'N/A'}</div>
                <div className="col-12 p-2 bg-danger-subtle rounded border"><strong>Allergies:</strong> <span className="text-danger fw-semibold">{data.history?.drugAllergiesDetails || 'None'}</span></div>
                <div className="col-12 p-2 bg-light rounded border"><strong>Medications:</strong> {data.history?.currentMedications || 'None'}</div>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-4 p-4">
              <h6 className="fw-bold mb-3"><i className="bi bi-flower1 me-2 text-success"></i>AYUSH Pariksha</h6>
              <div className="row g-2 small">
                {[
                  ['Prakriti', data.ayush?.prakriti],
                  ['Vikriti', data.ayush?.vikriti],
                  ['Agni', data.ayush?.agni],
                  ['Koshtha', data.ayush?.koshtha],
                  ['Nadi', data.ayush?.nadiPariksha],
                  ['Jihva', data.ayush?.jihvaPariksha],
                ].map(([k, v]) => v && (
                  <div key={k} className="col-6 p-2 bg-success-subtle rounded border">
                    <strong>{k}:</strong> {v}
                  </div>
                ))}
              </div>
              {data.ayush?.chikitsaSutra && (
                <div className="mt-3 p-2 bg-warning-subtle rounded border small">
                  <strong>Chikitsa Sutra:</strong> {data.ayush.chikitsaSutra}
                </div>
              )}
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4 mt-3">
              <h6 className="fw-bold mb-3"><i className="bi bi-translate me-2 text-info"></i>AI Summary</h6>
              <p className="small">{data.summary?.executiveSummary}</p>
              {data.summary?.summaryHindi && (
                <div className="p-2 bg-info-subtle rounded small">
                  <strong>हिंदी:</strong> {data.summary.summaryHindi}
                </div>
              )}
            </div>
          </div>

          {/* Longitudinal Timeline Component */}
          <div className="col-12">
            <PatientTimeline patientId={1} />
          </div>

          {/* Upload section */}
          <div className="col-12">
            <div className="card border-0 shadow-sm rounded-4 p-4">
              <h6 className="fw-bold mb-3"><i className="bi bi-cloud-upload me-2 text-secondary"></i>Upload Health Documents</h6>
              <div className="border-2 border-dashed rounded-3 p-4 text-center" style={{ borderStyle: 'dashed', borderColor: '#dee2e6' }}>
                <i className="bi bi-file-earmark-plus text-muted" style={{ fontSize: '2.5rem' }}></i>
                <div className="mt-2 text-muted small">Drag & drop or click to upload prescriptions, lab reports, discharge summaries</div>
                <input type="file" className="d-none" id="docUpload" multiple accept=".pdf,.jpg,.png,.jpeg" />
                <label htmlFor="docUpload" className="btn btn-outline-primary btn-sm mt-2">Browse Files</label>
                <div style={{ fontSize: '11px' }} className="text-muted mt-1">Supported: PDF, JPG, PNG (max 10MB each)</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
      )}
    </div>
  );
}
