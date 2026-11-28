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

export default function DoctorAnalyticsCharts() {
  // 1. Weekly Patient Consultations Trend (Line chart)
  const weeklyConsultationsData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'],
    datasets: [
      {
        label: 'OPD Patients Consulted',
        data: [14, 18, 22, 19, 25, 17, 21],
        borderColor: '#198754',
        backgroundColor: 'rgba(25, 135, 84, 0.15)',
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#198754',
        pointRadius: 4,
      },
      {
        label: 'Tele-Consultations',
        data: [3, 5, 4, 6, 8, 4, 7],
        borderColor: '#0d6efd',
        backgroundColor: 'rgba(13, 110, 253, 0.1)',
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#0d6efd',
        pointRadius: 4,
      }
    ]
  };

  // 2. Patient Blood Pressure & Vitals Trend (Line Chart)
  const vitalsTrendData = {
    labels: ['Visit 1 (Sep)', 'Visit 2 (Oct)', 'Visit 3 (Nov 10)', 'Visit 4 (Nov 20)', 'Current (Nov 28)'],
    datasets: [
      {
        label: 'Systolic BP (mmHg)',
        data: [142, 136, 130, 126, 120],
        borderColor: '#dc3545',
        backgroundColor: 'rgba(220, 53, 69, 0.2)',
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.2,
      },
      {
        label: 'Diastolic BP (mmHg)',
        data: [92, 88, 86, 82, 80],
        borderColor: '#ffc107',
        backgroundColor: 'rgba(255, 193, 7, 0.2)',
        pointRadius: 5,
        tension: 0.2,
      },
      {
        label: 'Blood Glucose (mg/dL)',
        data: [145, 132, 120, 112, 105],
        borderColor: '#0dcaf0',
        borderDash: [5, 5],
        tension: 0.2,
      }
    ]
  };

  // 3. Clinical Conditions / Diagnostic Distribution (Doughnut)
  const diagnosticsDistribution = {
    labels: [
      'Amavata (Rheumatoid)', 
      'Sandhivata (Osteoarthritis)', 
      'Prameha (Type 2 Diabetes)', 
      'Amlapitta (Hyperacidity)', 
      'Kasa / Shwasa (Respiratory)'
    ],
    datasets: [
      {
        data: [32, 26, 18, 14, 10],
        backgroundColor: [
          '#198754',
          '#0d6efd',
          '#ffc107',
          '#fd7e14',
          '#6f42c1'
        ],
        borderWidth: 2,
        hoverOffset: 6
      }
    ]
  };

  // 4. AYUSH Prakriti Distribution among OPD Patients (Bar Chart)
  const prakritiDistribution = {
    labels: ['Vata-Pitta', 'Pitta-Kapha', 'Vata-Kapha', 'Tridoshaja', 'Vata Pradhana', 'Kapha Pradhana'],
    datasets: [
      {
        label: 'Patients Count',
        data: [28, 24, 19, 12, 15, 11],
        backgroundColor: [
          'rgba(25, 135, 84, 0.8)',
          'rgba(13, 110, 253, 0.8)',
          'rgba(255, 193, 7, 0.8)',
          'rgba(111, 66, 193, 0.8)',
          'rgba(253, 126, 20, 0.8)',
          'rgba(32, 201, 151, 0.8)'
        ],
        borderRadius: 6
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
            <i className="bi bi-graph-up-arrow text-success me-2"></i>
            Doctor Clinical Analytics & Diagnostic Charts
          </h5>
          <div className="text-muted small">Real-time patient recovery metrics, consultation volume & vitals progression</div>
        </div>
        <span className="badge bg-success-subtle text-success p-2 px-3 rounded-pill fw-semibold">
          <i className="bi bi-shield-check me-1"></i>AIIA Clinical Data Insights
        </span>
      </div>

      <div className="row g-4">
        {/* Weekly Consultation Velocity */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 className="fw-bold text-dark mb-0">OPD vs. Tele-Consultation Volume</h6>
              <span className="badge bg-light text-secondary">Past 7 Days</span>
            </div>
            <p className="text-muted small mb-3">Track patient turnover across physical chamber and digital tele-consults.</p>
            <div style={{ height: '240px' }}>
              <Line data={weeklyConsultationsData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Patient Vitals Improvement Trend */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 className="fw-bold text-dark mb-0">Rohit Patel - Blood Pressure & Glucose Progression</h6>
              <span className="badge bg-success-subtle text-success">Positive Recovery</span>
            </div>
            <p className="text-muted small mb-3">Longitudinal vitals stabilization under prescribed Ayurvedic line of treatment.</p>
            <div style={{ height: '240px' }}>
              <Line data={vitalsTrendData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Clinical Case / Diagnosis Mix */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <h6 className="fw-bold text-dark mb-1">Diagnostic Classification Distribution</h6>
            <p className="text-muted small mb-2">Breakdown of primary clinical conditions diagnosed in Kayachikitsa OPD.</p>
            <div style={{ height: '220px' }} className="d-flex justify-content-center">
              <Doughnut 
                data={diagnosticsDistribution} 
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

        {/* Prakriti Distribution */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <h6 className="fw-bold text-dark mb-0">AYUSH Prakriti Profile Census</h6>
              <span className="badge bg-info-subtle text-info">AIIA Cohort</span>
            </div>
            <p className="text-muted small mb-2">Constitutional bodily dosha distribution among currently registered active patients.</p>
            <div style={{ height: '220px' }}>
              <Bar data={prakritiDistribution} options={chartOptions} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
