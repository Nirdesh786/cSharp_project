import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function ManagementPortal() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="d-flex min-vh-100" style={{ background: '#f8fafc' }}>
      <div className="bg-white border-end shadow-sm d-flex flex-column" style={{ width: '250px', minHeight: '100vh' }}>
        <div className="p-3 border-bottom d-flex align-items-center gap-2" style={{ background: '#334155' }}>
          <i className="bi bi-graph-up text-info fs-4"></i>
          <div>
            <div className="text-white fw-bold">MediCase</div>
            <div className="text-white-50" style={{ fontSize: '11px' }}>Executive Management</div>
          </div>
        </div>
        <div className="p-3 border-bottom">
          <div className="fw-bold small">Hospital Board & Ministry</div>
          <div className="text-muted" style={{ fontSize: '11px' }}>Strategic Healthcare Intelligence</div>
        </div>
        <div className="p-3 flex-grow-1">
          <button className="btn btn-outline-dark btn-sm w-100 mb-2 text-start"><i className="bi bi-bar-chart-fill me-2"></i>Executive KPIs</button>
          <button className="btn btn-outline-dark btn-sm w-100 mb-2 text-start"><i className="bi bi-cash-stack me-2"></i>Pharmacy Revenue</button>
          <button className="btn btn-outline-dark btn-sm w-100 mb-2 text-start"><i className="bi bi-pie-chart-fill me-2"></i>AYUSH Wing Usage</button>
        </div>
        <div className="p-3 border-top">
          <button className="btn btn-outline-danger btn-sm w-100" onClick={() => { logout(); navigate('/login'); }}>
            <i className="bi bi-box-arrow-right me-2"></i>Logout
          </button>
        </div>
      </div>

      <div className="flex-grow-1 p-4 overflow-auto">
        <h4 className="fw-bold text-dark mb-1">AIIA Executive Hospital Analytics</h4>
        <p className="text-muted small mb-4">Ministry of AYUSH Institutional Overview</p>

        <div className="row g-3 mb-4">
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
              <div className="text-muted small">Average Patient Wait Time</div>
              <div className="fs-3 fw-bold text-success">14 mins</div>
              <div className="small text-success">↓ 42% with AI Intake</div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
              <div className="text-muted small">Digital Case History Rate</div>
              <div className="fs-3 fw-bold text-primary">94.8%</div>
              <div className="small text-primary">Paperless OPD Target Met</div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
              <div className="text-muted small">AYUSH Formulation Dispensed</div>
              <div className="fs-3 fw-bold text-warning">1,240</div>
              <div className="small text-muted">Aushadhi Inventory in Sync</div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
              <div className="text-muted small">Bed Turnover Interval</div>
              <div className="fs-3 fw-bold text-dark">1.8 Days</div>
              <div className="small text-muted">Optimal Hospital Census</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
