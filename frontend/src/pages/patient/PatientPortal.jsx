import React, { useState } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import PatientDashboard from './PatientDashboard';
import BookAppointment from './BookAppointment';
import MyHistory from './MyHistory';
import AiAssistant from './AiAssistant';
import MyPrescriptions from './MyPrescriptions';
import OnlineConsult from './OnlineConsult';

export default function PatientPortal() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const nav = [
    { path: '/patient', label: 'My Health Home', icon: 'bi-grid-1x2-fill' },
    { path: '/patient/book', label: 'Book Appointment', icon: 'bi-calendar-plus-fill' },
    { path: '/patient/prescriptions', label: 'Active Prescriptions', icon: 'bi-capsule-pill' },
    { path: '/patient/consult', label: 'Online OPD Chamber', icon: 'bi-camera-video-fill' },
    { path: '/patient/history', label: 'Medical History & EHR', icon: 'bi-file-earmark-medical-fill' },
    { path: '/patient/ai', label: 'AI Health Assistant', icon: 'bi-robot' },
  ];

  const isActive = (path) => path === '/patient' ? location.pathname === '/patient' : location.pathname.startsWith(path);

  return (
    <div className="d-flex min-vh-100" style={{ background: '#f8fafc' }}>
      {/* Premium Sidebar */}
      <div 
        className="mc-sidebar d-flex flex-column shadow-sm"
        style={{ width: '260px', minHeight: '100vh', position: 'sticky', top: 0, zIndex: 100 }}
      >
        {/* Brand Header */}
        <div className="p-3 border-bottom d-flex align-items-center gap-3" style={{ background: '#0284c7' }}>
          <div className="rounded-3 bg-white p-2 d-flex align-items-center justify-content-center shadow-sm" style={{ width: 42, height: 42 }}>
            <i className="bi bi-heart-pulse-fill text-primary fs-4"></i>
          </div>
          <div>
            <div className="text-white fw-bold brand-font fs-5 lh-1">MediCase</div>
            <div className="text-white-50 small mt-1" style={{ fontSize: '11px', letterSpacing: '0.05em' }}>PATIENT HEALTH PORTAL</div>
          </div>
        </div>

        {/* User Card */}
        <div className="p-3 border-bottom bg-light">
          <div className="d-flex align-items-center gap-3">
            <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold shadow-sm"
              style={{ width: 44, height: 44, fontSize: 16 }}>
              {user?.fullName?.[0] || 'R'}
            </div>
            <div className="overflow-hidden">
              <div className="fw-bold small text-dark text-truncate">{user?.fullName || 'Rohit Patel'}</div>
              <div className="text-muted d-flex align-items-center gap-1" style={{ fontSize: '11px' }}>
                <span className="badge bg-primary-subtle text-primary py-0 px-1">{user?.patientId || 'MC-2026-0001'}</span>
                <span>• {user?.role || 'Patient'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-grow-1 p-3">
          <div className="small text-uppercase fw-bold text-muted px-2 mb-2" style={{ fontSize: '10px', letterSpacing: '0.08em' }}>
            Menu Navigation
          </div>
          {nav.map(item => (
            <Link 
              key={item.path} 
              to={item.path}
              className={`mc-nav-link ${isActive(item.path) ? 'active-patient' : ''}`}
            >
              <i className={`bi ${item.icon} fs-5`}></i>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Bottom Hospital Contact & Logout */}
        <div className="p-3 border-top bg-white">
          <div className="p-2 rounded-3 bg-light border mb-2 d-flex align-items-center gap-2">
            <i className="bi bi-shield-check text-success fs-5"></i>
            <div style={{ fontSize: '11px' }}>
              <div className="fw-bold text-dark">AIIA Safe Care</div>
              <div className="text-muted">ABDM Verified</div>
            </div>
          </div>
          <button className="btn btn-outline-danger w-100 btn-sm fw-semibold rounded-3 py-2" onClick={() => { logout(); navigate('/login'); }}>
            <i className="bi bi-box-arrow-right me-2"></i>Sign Out
          </button>
        </div>
      </div>

      {/* Main Content Pane */}
      <div className="flex-grow-1 overflow-auto">
        <Routes>
          <Route index element={<PatientDashboard />} />
          <Route path="book" element={<BookAppointment />} />
          <Route path="history" element={<MyHistory />} />
          <Route path="prescriptions" element={<MyPrescriptions />} />
          <Route path="consult" element={<OnlineConsult />} />
          <Route path="ai" element={<AiAssistant />} />
        </Routes>
      </div>
    </div>
  );
}
