import React, { useState } from 'react';

const DEPARTMENTS = [
  { id: 1, name: 'Kayachikitsa (General Medicine)', doctors: ['Dr. Ananya Iyer', 'Dr. Suresh Nair'], slots: ['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','03:00 PM','03:30 PM'] },
  { id: 2, name: 'Detoxification & Rejuvenation Therapy (Cleanse & Wellness)', doctors: ['Dr. Ramesh Kumar', 'Dr. Priya Sharma'], slots: ['10:00 AM','10:30 AM','11:00 AM','02:00 PM','02:30 PM'] },
  { id: 3, name: 'Shalya Tantra (Surgery)', doctors: ['Dr. Vikram Singh'], slots: ['08:00 AM','08:30 AM','09:00 AM','09:30 AM'] },
  { id: 4, name: 'Integrative & Emergency Medicine', doctors: ['Dr. Meera Joshi', 'Dr. Ahmed Khan'], slots: ['11:00 AM','11:30 AM','12:00 PM','04:00 PM','04:30 PM'] },
];

const AVAILABLE_BEDS = [
  { ward: 'General Ward A', total: 20, available: 8 },
  { ward: 'Detoxification & Wellness Wing', total: 10, available: 3 },
  { ward: 'Private Rooms', total: 8, available: 2 },
  { ward: 'ICU / Emergency', total: 6, available: 1 },
];

export default function BookAppointment() {
  const [step, setStep] = useState(1);
  const [dept, setDept] = useState(null);
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [reason, setReason] = useState('');
  const [booked, setBooked] = useState(false);
  const [token] = useState('T-' + Math.floor(Math.random() * 900 + 100));

  const submit = () => setBooked(true);

  if (booked) return (
    <div className="p-4 d-flex justify-content-center">
      <div className="card border-0 shadow rounded-4 p-5 text-center" style={{ maxWidth: 480 }}>
        <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '4rem' }}></i>
        <h4 className="fw-bold mt-3">Appointment Confirmed!</h4>
        <div className="p-3 bg-success-subtle rounded-3 mt-3">
          <div className="fs-2 fw-bold text-success">{token}</div>
          <div className="small text-muted">Your OPD Token Number</div>
        </div>
        <div className="mt-3 text-start small">
          <div className="mb-1"><strong>Department:</strong> {dept?.name}</div>
          <div className="mb-1"><strong>Doctor:</strong> {doctor}</div>
          <div className="mb-1"><strong>Date:</strong> {date}</div>
          <div className="mb-1"><strong>Time:</strong> {slot}</div>
          <div className="mb-1"><strong>Reason:</strong> {reason}</div>
        </div>
        <button className="btn btn-primary mt-3 w-100" onClick={() => { setBooked(false); setStep(1); setDept(null); setDoctor(''); setDate(''); setSlot(''); }}>
          Book Another Appointment
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-4">
      <div className="d-flex align-items-center gap-2 mb-4">
        <i className="bi bi-calendar-plus text-primary fs-4"></i>
        <div>
          <h5 className="fw-bold mb-0">Book an Appointment</h5>
          <div className="text-muted small">All India Institute of Ayurveda</div>
        </div>
      </div>

      {/* Bed Availability Strip */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4">
        <h6 className="fw-semibold mb-3"><i className="bi bi-hospital me-2 text-info"></i>Current Bed Availability</h6>
        <div className="row g-2">
          {AVAILABLE_BEDS.map(b => (
            <div key={b.ward} className="col-6 col-md-3">
              <div className="p-2 border rounded-3 text-center">
                <div className={`fs-4 fw-bold ${b.available === 0 ? 'text-danger' : b.available <= 2 ? 'text-warning' : 'text-success'}`}>
                  {b.available}/{b.total}
                </div>
                <div style={{ fontSize: '11px' }} className="text-muted">{b.ward}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Steps */}
      <div className="d-flex gap-2 mb-4">
        {['Department', 'Doctor & Date', 'Slot & Confirm'].map((s, i) => (
          <div key={s} className="flex-grow-1 text-center">
            <div className={`rounded-pill mb-1 ${i + 1 <= step ? 'bg-primary' : 'bg-light border'}`} style={{ height: 6 }} />
            <div style={{ fontSize: '11px' }} className={i + 1 <= step ? 'text-primary fw-semibold' : 'text-muted'}>{s}</div>
          </div>
        ))}
      </div>

      {/* Step 1: Department */}
      {step === 1 && (
        <div>
          <h6 className="fw-semibold mb-3">Select Department</h6>
          <div className="row g-3">
            {DEPARTMENTS.map(d => (
              <div key={d.id} className="col-md-6">
                <div className={`card border-2 rounded-4 p-3 cursor-pointer ${dept?.id === d.id ? 'border-primary bg-primary-subtle' : 'border-light'}`}
                  onClick={() => setDept(d)} style={{ cursor: 'pointer' }}>
                  <div className="d-flex align-items-center gap-2">
                    <i className={`bi bi-hospital fs-4 ${dept?.id === d.id ? 'text-primary' : 'text-muted'}`}></i>
                    <div>
                      <div className="fw-semibold small">{d.name}</div>
                      <div style={{ fontSize: '11px' }} className="text-muted">{d.doctors.length} Doctors Available</div>
                    </div>
                    {dept?.id === d.id && <i className="bi bi-check-circle-fill text-primary ms-auto"></i>}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="btn btn-primary mt-4" disabled={!dept} onClick={() => setStep(2)}>Next: Choose Doctor →</button>
        </div>
      )}

      {/* Step 2: Doctor & Date */}
      {step === 2 && dept && (
        <div>
          <h6 className="fw-semibold mb-3">Select Doctor & Date</h6>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Available Doctors</label>
            <div className="row g-2">
              {dept.doctors.map(d => (
                <div key={d} className="col-md-6">
                  <div className={`p-3 border rounded-3 d-flex align-items-center gap-2 ${doctor === d ? 'border-primary bg-primary-subtle' : ''}`}
                    style={{ cursor: 'pointer' }} onClick={() => setDoctor(d)}>
                    <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold" style={{ width: 36, height: 36, fontSize: 13 }}>
                      {d.split(' ').slice(-1)[0][0]}
                    </div>
                    <div>
                      <div className="small fw-semibold">{d}</div>
                      <div style={{ fontSize: '11px' }} className="text-success">Available Today</div>
                    </div>
                    {doctor === d && <i className="bi bi-check-circle-fill text-primary ms-auto"></i>}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Preferred Date</label>
            <input type="date" className="form-control" style={{ maxWidth: 220 }}
              min={new Date().toISOString().split('T')[0]} value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Reason for Visit</label>
            <textarea className="form-control" rows={2} placeholder="Briefly describe your health concern..."
              value={reason} onChange={e => setReason(e.target.value)} />
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary" onClick={() => setStep(1)}>← Back</button>
            <button className="btn btn-primary" disabled={!doctor || !date} onClick={() => setStep(3)}>Next: Choose Time Slot →</button>
          </div>
        </div>
      )}

      {/* Step 3: Time Slot */}
      {step === 3 && (
        <div>
          <h6 className="fw-semibold mb-3">Select Time Slot</h6>
          <div className="p-3 bg-light rounded-3 mb-3 small">
            <strong>{doctor}</strong> · {dept?.name} · {date}
          </div>
          <div className="d-flex flex-wrap gap-2 mb-4">
            {dept?.slots.map(s => (
              <button key={s} className={`btn btn-sm ${slot === s ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => setSlot(s)}>{s}</button>
            ))}
          </div>
          {slot && (
            <div className="card border-0 bg-success-subtle p-3 rounded-3 mb-3 small">
              <strong>Appointment Summary</strong>
              <div className="mt-1">Dr: {doctor} | Dept: {dept?.name} | Date: {date} | Time: {slot}</div>
            </div>
          )}
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary" onClick={() => setStep(2)}>← Back</button>
            <button className="btn btn-success fw-bold" disabled={!slot} onClick={submit}>
              <i className="bi bi-check-lg me-1"></i>Confirm Appointment
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
