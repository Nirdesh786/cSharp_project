import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AdminAnalyticsCharts() {
  // 1. Monthly Hospital Patient Footfall & Registration Trend (Line)
  const footfallData = {
    labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov (Current)'],
    datasets: [
      {
        label: 'OPD Patients Registered',
        data: [420, 560, 680, 810, 940, 1180],
        borderColor: '#0d6efd',
        backgroundColor: 'rgba(13, 110, 253, 0.15)',
        tension: 0.35,
        fill: true,
        pointRadius: 5,
        pointBackgroundColor: '#0d6efd'
      },
      {
        label: 'In-Patient (IPD) Admissions',
        data: [120, 145, 170, 190, 215, 260],
        borderColor: '#198754',
        backgroundColor: 'rgba(25, 135, 84, 0.1)',
        tension: 0.35,
        fill: true,
        pointRadius: 5,
        pointBackgroundColor: '#198754'
      }
    ]
  };

  // 2. Department-wise Patient Flow (Bar Chart)
  const departmentFlowData = {
    labels: [
      'General Medicine', 
      'Detoxification & Rejuvenation', 
      'Surgery & Wound Care', 
      'Integrative & Emergency', 
      'ENT & Ophthalmology', 
      'Maternity & Gynecology'
    ],
    datasets: [
      {
        label: 'Active Consultations',
        data: [385, 290, 195, 140, 110, 95],
        backgroundColor: [
          'rgba(13, 110, 253, 0.8)',
          'rgba(25, 135, 84, 0.8)',
          'rgba(220, 53, 69, 0.8)',
          'rgba(255, 193, 7, 0.8)',
          'rgba(111, 66, 193, 0.8)',
          'rgba(13, 202, 240, 0.8)'
        ],
        borderRadius: 6
      }
    ]
  };

  // 3. Live Hospital Bed Occupancy by Ward (Doughnut)
  const bedCensusData = {
    labels: ['Occupied Beds (30)', 'Vacant / Ready (14)', 'Under Sanitization (4)', 'Maintenance (2)'],
    datasets: [
      {
        data: [30, 14, 4, 2],
        backgroundColor: [
          '#dc3545',
          '#198754',
          '#ffc107',
          '#6c757d'
        ],
        borderWidth: 2,
        hoverOffset: 6
      }
    ]
  };

  // 4. Pharmacy & Aushadhi Dispensing Volume (Bar Chart)
  const pharmacyDispensingData = {
    labels: ['Ashwagandha', 'Triphala', 'Kaishore Guggulu', 'Brahmi Vati', 'Eranda Taila', 'Neem Extract'],
    datasets: [
      {
        label: 'Units Dispensed (Past 30 Days)',
        data: [420, 380, 260, 210, 175, 140],
        backgroundColor: 'rgba(25, 135, 84, 0.75)',
        borderColor: '#198754',
        borderWidth: 1,
        borderRadius: 5
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { boxWidth: 12, font: { size: 11 } }
      }
    },
    scales: {
      y: {
        ticks: { font: { size: 10 } },
        grid: { color: 'rgba(0,0,0,0.05)' }
      },
      x: {
        ticks: { font: { size: 10 } },
        grid: { display: false }
      }
    }
  };

  return (
    <div className="mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 className="fw-bold text-dark mb-0">
            <i className="bi bi-bar-chart-line-fill text-primary me-2"></i>
            Hospital Operational Graphs & Resource Analytics
          </h5>
          <div className="text-muted small">Live graphical census, department patient velocity & bed allocation metrics</div>
        </div>
        <span className="badge bg-primary-subtle text-primary p-2 px-3 rounded-pill fw-semibold">
          <i className="bi bi-hospital me-1"></i>AIIA Hospital Command Center
        </span>
      </div>

      <div className="row g-4">
        {/* Footfall Trend */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <h6 className="fw-bold text-dark mb-0">Patient Intake Growth (OPD vs. IPD Admissions)</h6>
              <span className="badge bg-success-subtle text-success">↑ 26% Growth</span>
            </div>
            <p className="text-muted small mb-3">Longitudinal registration surge following digital AI case intake adoption.</p>
            <div style={{ height: '240px' }}>
              <Line data={footfallData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Live Bed Census */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <h6 className="fw-bold text-dark mb-1">Ward Bed Allocation & Census (50 Total)</h6>
            <p className="text-muted small mb-2">Live ward utilization: 60% occupied with 14 vacant beds ready.</p>
            <div style={{ height: '220px' }} className="d-flex justify-content-center">
              <Doughnut 
                data={bedCensusData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } }
                  }
                }} 
              />
            </div>
          </div>
        </div>

        {/* Department Volume */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <h6 className="fw-bold text-dark mb-0">Department-wise Patient Load</h6>
              <span className="badge bg-light text-secondary">AIIA Wings</span>
            </div>
            <p className="text-muted small mb-3">Daily patient distribution across modern and AYUSH specialty departments.</p>
            <div style={{ height: '230px' }}>
              <Bar data={departmentFlowData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Aushadhi Dispensing */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <h6 className="fw-bold text-dark mb-0">Pharmacy Aushadhi Dispensing Velocity</h6>
              <span className="badge bg-success-subtle text-success">Adequate Stock</span>
            </div>
            <p className="text-muted small mb-3">Top Ayurvedic medicine formulations dispensed to outpatients this month.</p>
            <div style={{ height: '230px' }}>
              <Bar data={pharmacyDispensingData} options={chartOptions} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
