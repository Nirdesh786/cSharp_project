import React from 'react';

export default function MyPrescriptions() {
  const prescriptions = [
    {
      id: 'RX-2026-001', date: '2026-11-10', doctor: 'Dr. Ananya Iyer', dept: 'Kayachikitsa',
      diagnosis: 'Amavata (Rheumatoid Arthritis) with Mandagni',
      medicines: [
        { name: 'Triphala Churna', dosage: '5g with warm water', timing: 'Bedtime', duration: '30 days' },
        { name: 'Ashwagandha Capsule', dosage: '500mg', timing: 'Morning & Evening', duration: '30 days' },
        { name: 'Guggul Tablet', dosage: '500mg', timing: 'After meals', duration: '15 days' },
      ],
      advice: 'Avoid cold foods, cold drinks, and daytime sleeping. Apply warm sesame oil to joints daily.',
      followUp: '2026-12-10',
      status: 'Active',
    },
    {
      id: 'RX-2026-000', date: '2026-09-15', doctor: 'Dr. Ramesh Kumar', dept: 'Detoxification & Rejuvenation Therapy',
      diagnosis: 'Therapeutic Cleansing Preparation – Metabolic Shodhana',
      medicines: [
        { name: 'Castor Oil (Eranda Taila)', dosage: '30ml with warm milk', timing: 'Morning (empty stomach)', duration: '1 day (procedure)' },
      ],
      advice: 'Complete bed rest on procedure day. Light diet – rice gruel only.',
      followUp: '2026-10-01',
      status: 'Completed',
    },
  ];

  return (
    <div className="p-4">
      <div className="d-flex align-items-center gap-2 mb-4">
        <i className="bi bi-capsule text-primary fs-4"></i>
        <div>
          <h5 className="fw-bold mb-0">My Prescriptions</h5>
          <div className="text-muted small">All prescriptions from your doctors</div>
        </div>
      </div>

      {prescriptions.map(rx => (
        <div key={rx.id} className="card border-0 shadow-sm rounded-4 p-4 mb-4">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <span className="badge bg-primary-subtle text-primary fw-semibold me-2">{rx.id}</span>
              <span className={`badge ${rx.status === 'Active' ? 'bg-success' : 'bg-secondary'}`}>{rx.status}</span>
              <div className="mt-1 small text-muted">
                <i className="bi bi-person me-1"></i>{rx.doctor} · {rx.dept} · <i className="bi bi-calendar3 me-1"></i>{rx.date}
              </div>
            </div>
            <button className="btn btn-outline-danger btn-sm fw-semibold" onClick={() => window.open('/api/api/patient/1/casesheet/pdf', '_blank')}>
              <i className="bi bi-file-earmark-pdf me-1"></i>Download Official PDF Case Sheet
            </button>
          </div>

          <div className="p-2 bg-info-subtle rounded-3 mb-3 small">
            <strong>Diagnosis:</strong> {rx.diagnosis}
          </div>

          <table className="table table-sm table-bordered rounded-3 overflow-hidden small mb-3">
            <thead className="table-light">
              <tr><th>Medicine</th><th>Dosage</th><th>Timing</th><th>Duration</th></tr>
            </thead>
            <tbody>
              {rx.medicines.map((m, i) => (
                <tr key={i}>
                  <td className="fw-semibold">{m.name}</td>
                  <td>{m.dosage}</td>
                  <td>{m.timing}</td>
                  <td>{m.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="p-2 bg-warning-subtle rounded-3 small mb-2">
            <i className="bi bi-info-circle me-1"></i><strong>Doctor's Advice:</strong> {rx.advice}
          </div>
          <div className="small text-muted">
            <i className="bi bi-calendar-check me-1"></i>Follow-up: <strong>{rx.followUp}</strong>
          </div>
        </div>
      ))}
    </div>
  );
}
