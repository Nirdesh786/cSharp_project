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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const nav = [
    { path: '/patient', label: 'Dashboard', icon: 'bi-house-fill' },
    { path: '/patient/book', label: 'Book Appointment', icon: 'bi-calendar-plus' },
    { path: '/patient/history', label: 'My Health History', icon: 'bi-file-medical' },
    { path: '/patient/prescriptions', label: 'My Prescriptions', icon: 'bi-capsule' },
    { path: '/patient/consult', label: 'Online Consult', icon: 'bi-camera-video' },
    { path: '/patient/ai', label: 'AI Health Assistant', icon: 'bi-robot' },
  ];

  const isActive = (path) => path === '/patient' ? location.pathname === '/patient' : location.pathname.startsWith(path);

  return (
    <div className="d-flex min-vh-100" style={{ background: '#f0f4f8' }}>
      {/* Sidebar */}
      <div className={`d-flex flex-column bg-white border-end shadow-sm ${sidebarOpen ? 'd-block' : ''}`}
        style={{ width: '240px', minHeight: '100vh', position: 'sticky', top: 0 }}>
        <div className="p-3 border-bottom d-flex align-items-center gap-2" style={{ background: '#0d6efd' }}>
          <i className="bi bi-heart-pulse-fill text-white fs-4"></i>
          <div>
            <div className="text-white fw-bold small">MediCase</div>
            <div className="text-white-50" style={{ fontSize: '10px' }}>Patient Portal</div>
          </div>
        </div>

        {/* User Info */}
        <div className="p-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold"
              style={{ width: 38, height: 38, fontSize: 14 }}>
              {user?.fullName?.[0] || 'P'}
            </div>
            <div>
              <div className="fw-semibold small text-dark">{user?.fullName || 'Patient'}</div>
              <div className="text-muted" style={{ fontSize: '11px' }}>{user?.patientId || 'MC-2026'}</div>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-grow-1 p-2">
          {nav.map(item => (
            <Link key={item.path} to={item.path}
              className={`d-flex align-items-center gap-2 px-3 py-2 rounded-3 mb-1 text-decoration-none small fw-semibold
                ${isActive(item.path) ? 'bg-primary text-white' : 'text-secondary'}`}
              style={{ transition: 'all 0.15s' }}>
              <i className={`bi ${item.icon}`}></i>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-top">
          <button className="btn btn-outline-danger w-100 btn-sm" onClick={() => { logout(); navigate('/login'); }}>
            <i className="bi bi-box-arrow-right me-2"></i>Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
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
