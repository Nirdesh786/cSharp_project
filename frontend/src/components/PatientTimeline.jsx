import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function PatientTimeline({ patientId }) {
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (patientId) loadTimeline();
  }, [patientId]);

  const loadTimeline = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/api/patient/${patientId || 1}/timeline`);
      setTimeline(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getBadge = (type) => {
    switch (type) {
      case 'Consultation': return { icon: 'bi-stethoscope', bg: 'bg-primary text-white' };
      case 'CaseIntake': return { icon: 'bi-file-earmark-medical', bg: 'bg-info text-white' };
      case 'VitalsRecording': return { icon: 'bi-activity', bg: 'bg-success text-white' };
      default: return { icon: 'bi-calendar-event', bg: 'bg-secondary text-white' };
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="fw-bold mb-0 text-dark">
          <i className="bi bi-clock-history text-primary me-2"></i>
          Longitudinal Patient Clinical Timeline
        </h5>
        <button className="btn btn-outline-secondary btn-sm" onClick={loadTimeline} disabled={loading}>
          <i className="bi bi-arrow-clockwise me-1"></i>Refresh
        </button>
      </div>

      {loading ? (
        <div className="text-center py-4"><span className="spinner-border spinner-border-sm text-primary" /> Loading timeline...</div>
      ) : timeline.length === 0 ? (
        <div className="text-muted small py-3 text-center">No past encounters recorded yet.</div>
      ) : (
        <div className="position-relative ps-4 border-start border-2 border-primary-subtle ms-3 my-2">
          {timeline.map((item, idx) => {
            const badge = getBadge(item.type);
            return (
              <div key={idx} className="mb-4 position-relative">
                {/* Marker icon */}
                <div 
                  className={`position-absolute rounded-circle d-flex align-items-center justify-content-center ${badge.bg}`}
                  style={{ width: '28px', height: '28px', left: '-39px', top: '2px' }}
                >
                  <i className={`bi ${badge.icon} small`}></i>
                </div>

                <div className="card border-0 bg-light rounded-3 p-3">
                  <div className="d-flex justify-content-between align-items-start mb-1">
                    <span className="fw-bold text-dark">{item.title}</span>
                    <span className="small text-muted">{new Date(item.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                  </div>

                  {item.type === 'Consultation' && (
                    <div className="small">
                      <div className="text-primary fw-semibold">{item.doctor}</div>
                      <div className="mt-1"><strong>Diagnosis:</strong> {item.diagnosis || 'Clinical evaluation'}</div>
                      {item.notes && <div className="text-muted"><strong>Notes:</strong> {item.notes}</div>}
                      {item.prescriptionNumber && (
                        <div className="mt-2 p-2 bg-success-subtle rounded border">
                          <span className="fw-bold text-success"><i className="bi bi-capsule me-1"></i>Prescription {item.prescriptionNumber}</span>
                          <span className="badge bg-success ms-2">{item.medicationsCount} Items</span>
                        </div>
                      )}
                    </div>
                  )}

                  {item.type === 'CaseIntake' && (
                    <div className="small">
                      <div><strong>Chief Complaint:</strong> {item.chiefComplaint} ({item.duration})</div>
                      <div><strong>Severity:</strong> {item.severity}</div>
                      {item.allergies && <div className="text-danger fw-semibold"><i className="bi bi-exclamation-triangle-fill me-1"></i>Allergies: {item.allergies}</div>}
                    </div>
                  )}

                  {item.type === 'VitalsRecording' && (
                    <div className="small d-flex flex-wrap gap-3">
                      <span><strong>BP:</strong> {item.bp}</span>
                      <span><strong>HR:</strong> {item.pulse}</span>
                      <span><strong>Temp:</strong> {item.temp}</span>
                      <span><strong>SpO2:</strong> {item.spo2}</span>
                      {item.bmi && <span><strong>BMI:</strong> {item.bmi} kg/m²</span>}
                      {item.glucose && <span><strong>Glucose:</strong> {item.glucose}</span>}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
