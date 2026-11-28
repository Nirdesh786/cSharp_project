import React, { useState } from 'react';

export default function OnlineConsult() {
  const [inCall, setInCall] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState('Dr. Ananya Iyer (Kayachikitsa)');
  const [audioMuted, setAudioMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { sender: 'System', text: 'Secure encrypted telemedicine room initialized.' },
    { sender: 'Dr. Ananya Iyer', text: 'Namaste! Please let me know how you are feeling today.' }
  ]);
  const [chatInput, setChatInput] = useState('');

  const sendMsg = () => {
    if (!chatInput.trim()) return;
    setChatMessages(prev => [...prev, { sender: 'You', text: chatInput.trim() }]);
    setChatInput('');
  };

  return (
    <div className="p-4">
      <div className="d-flex align-items-center gap-2 mb-4">
        <i className="bi bi-camera-video text-primary fs-4"></i>
        <div>
          <h5 className="fw-bold mb-0">Online Tele-Consultation</h5>
          <div className="text-muted small">Live Audio/Video OPD with AIIA Specialists</div>
        </div>
      </div>

      {!inCall ? (
        <div className="row g-4">
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-4 p-4">
              <h6 className="fw-bold mb-3">Join Virtual Consultation Room</h6>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Consulting Specialist</label>
                <select className="form-select" value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)}>
                  <option>Dr. Ananya Iyer (General Medicine)</option>
                  <option>Dr. Ramesh Kumar (Detoxification & Rejuvenation Therapy)</option>
                  <option>Dr. Vikram Singh (Surgery & Wound Care)</option>
                  <option>Dr. Meera Joshi (Integrative Medicine)</option>
                </select>
              </div>
              <div className="p-3 bg-light rounded-3 mb-3 small">
                <div><i className="bi bi-shield-lock-fill text-success me-2"></i><strong>ABDM & Telemedicine Practice Guidelines compliant</strong></div>
                <div className="text-muted mt-1">High-definition audio/video with instant prescription sharing & electronic consent.</div>
              </div>
              <button className="btn btn-success fw-bold py-2 px-4 rounded-pill" onClick={() => setInCall(true)}>
                <i className="bi bi-camera-video-fill me-2"></i>Start Video Consultation
              </button>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-4 p-4 text-center">
              <i className="bi bi-person-video3 text-primary display-4 mb-2"></i>
              <h6 className="fw-bold">Doctor Waiting Status</h6>
              <p className="text-muted small">Doctor is ready and available in the queue. Token: <strong>T-004</strong></p>
              <div className="badge bg-success-subtle text-success p-2">Doctor In Chamber - Ready for Call</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          <div className="col-lg-8">
            <div className="card border-0 bg-dark text-white rounded-4 overflow-hidden position-relative" style={{ height: '480px' }}>
              <div className="d-flex align-items-center justify-content-center h-100 flex-column">
                <i className="bi bi-person-fill display-1 text-secondary"></i>
                <div className="fs-5 fw-semibold mt-2">{selectedDoctor}</div>
                <div className="badge bg-danger mt-1 animate-pulse">● LIVE CONSULTATION</div>
              </div>
              {/* Patient thumbnail */}
              <div className="position-absolute bottom-0 end-0 m-3 border border-white rounded-3 bg-secondary p-2 text-center" style={{ width: 140, height: 100 }}>
                <i className="bi bi-person text-light fs-2"></i>
                <div style={{ fontSize: '10px' }} className="text-white">You (Patient)</div>
              </div>
              {/* Controls */}
              <div className="position-absolute bottom-0 start-50 translate-middle-x mb-3 d-flex gap-2">
                <button className={`btn rounded-circle ${audioMuted ? 'btn-danger' : 'btn-light'}`} onClick={() => setAudioMuted(!audioMuted)}>
                  <i className={`bi ${audioMuted ? 'bi-mic-mute-fill' : 'bi-mic-fill'}`}></i>
                </button>
                <button className={`btn rounded-circle ${videoOff ? 'btn-danger' : 'btn-light'}`} onClick={() => setVideoOff(!videoOff)}>
                  <i className={`bi ${videoOff ? 'bi-camera-video-off-fill' : 'bi-camera-video-fill'}`}></i>
                </button>
                <button className="btn btn-danger rounded-pill px-4 fw-bold" onClick={() => setInCall(false)}>
                  <i className="bi bi-telephone-x-fill me-2"></i>End Call
                </button>
              </div>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 d-flex flex-column" style={{ height: '480px' }}>
              <div className="p-3 border-bottom fw-bold small"><i className="bi bi-chat-dots me-2"></i>Consultation Live Chat</div>
              <div className="p-3 flex-grow-1 overflow-auto small">
                {chatMessages.map((m, idx) => (
                  <div key={idx} className="mb-2">
                    <span className="fw-bold text-primary">{m.sender}: </span>
                    <span>{m.text}</span>
                  </div>
                ))}
              </div>
              <div className="p-2 border-top d-flex gap-2">
                <input className="form-control form-control-sm" placeholder="Type message..." value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMsg()} />
                <button className="btn btn-primary btn-sm" onClick={sendMsg}><i className="bi bi-send"></i></button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
