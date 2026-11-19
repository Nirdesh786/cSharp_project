import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import PatientPortal from './pages/patient/PatientPortal';
import DoctorPortal from './pages/doctor/DoctorPortal';
import AdminPortal from './pages/admin/AdminPortal';
import ManagementPortal from './pages/management/ManagementPortal';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Default route goes to login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Auth routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Patient Portal */}
        <Route path="/patient/*" element={
          <ProtectedRoute roles={['Patient']}>
            <PatientPortal />
          </ProtectedRoute>
        } />

        {/* Doctor Portal */}
        <Route path="/doctor/*" element={
          <ProtectedRoute roles={['Doctor']}>
            <DoctorPortal />
          </ProtectedRoute>
        } />

        {/* Admin Portal */}
        <Route path="/admin/*" element={
          <ProtectedRoute roles={['Admin', 'SuperAdmin', 'Nurse', 'Receptionist', 'Pharmacist']}>
            <AdminPortal />
          </ProtectedRoute>
        } />

        {/* Management Portal */}
        <Route path="/management/*" element={
          <ProtectedRoute roles={['Management', 'SuperAdmin']}>
            <ManagementPortal />
          </ProtectedRoute>
        } />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}
