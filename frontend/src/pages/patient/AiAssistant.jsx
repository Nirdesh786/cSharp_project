import React, { useState } from 'react';

const MEDICINE_DB = [
  { name: 'Ashwagandha', generic: 'Withania somnifera', category: 'AYUSH/Adaptogen', uses: 'Stress, anxiety, fatigue, immunity boost, joint pain', dosage: '300-500mg twice daily', sideEffects: 'Mild GI upset if taken on empty stomach', available: true },
  { name: 'Triphala', generic: 'Amalaki + Bibhitaki + Haritaki', category: 'AYUSH/Digestive', uses: 'Constipation, digestion, eye health, detoxification', dosage: '1-2 tsp powder in warm water at night', sideEffects: 'Loose stools if overdosed', available: true },
  { name: 'Brahmi', generic: 'Bacopa monnieri', category: 'AYUSH/Nootropic', uses: 'Memory, concentration, anxiety, epilepsy support', dosage: '300mg extract twice daily', sideEffects: 'Nausea, dry mouth (rare)', available: true },
  { name: 'Amlodipine', generic: 'Amlodipine Besylate', category: 'Cardiovascular', uses: 'High blood pressure, angina, heart disease', dosage: '5-10mg once daily', sideEffects: 'Ankle swelling, flushing, headache', available: true },
  { name: 'Metformin', generic: 'Metformin HCl', category: 'Antidiabetic', uses: 'Type 2 diabetes, PCOS, insulin resistance', dosage: '500-1000mg twice daily with food', sideEffects: 'Nausea, diarrhea, vitamin B12 deficiency', available: true },
  { name: 'Guggul', generic: 'Commiphora mukul', category: 'AYUSH/Lipid', uses: 'High cholesterol, arthritis, obesity, thyroid support', dosage: '500mg extract twice daily', sideEffects: 'Skin rash in some; avoid in pregnancy', available: false },
  { name: 'Neem', generic: 'Azadirachta indica', category: 'AYUSH/Antimicrobial', uses: 'Skin infections, diabetes support, blood purification', dosage: 'Extract 250-500mg daily', sideEffects: 'Large doses can be liver toxic', available: true },
  { name: 'Tulsi', generic: 'Ocimum tenuiflorum', category: 'AYUSH/Immunomodulator', uses: 'Respiratory infections, stress, fever, immunity', dosage: '300-600mg extract daily', sideEffects: 'Blood thinning effect – caution with anticoagulants', available: true },
];

export default function AiAssistant() {
  const [messages, setMessages] = useState([
    { from: 'ai', text: 'Namaste! 🙏 I am your MediCase AI Health Assistant. I can help you with:\n\n• Medicine information (what it is used for, dosage, side effects)\n• Symptoms guidance\n• Available doctors at AIIA\n• Bed availability\n• Appointment help\n• General Ayurvedic health tips\n\nHow can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [medQuery, setMedQuery] = useState('');
  const [medResults, setMedResults] = useState([]);

  const addMsg = (from, text) => setMessages(m => [...m, { from, text }]);

  const handleSend = () => {
    if (!input.trim()) return;
    const q = input.trim().toLowerCase();
    addMsg('user', input.trim());
    setInput('');
    setLoading(true);

    setTimeout(() => {
      let reply = '';

      // Medicine queries
      const med = MEDICINE_DB.find(m => q.includes(m.name.toLowerCase()) || q.includes(m.generic.toLowerCase()));
      if (med) {
        reply = `📋 **${med.name}** (${med.generic})\n\n🔵 Category: ${med.category}\n✅ Uses: ${med.uses}\n💊 Dosage: ${med.dosage}\n⚠️ Side Effects: ${med.sideEffects}\n🏥 Availability: ${med.available ? 'Available at AIIA Pharmacy' : 'Currently Out of Stock'}`;
      }
      // Bed queries
      else if (q.includes('bed') || q.includes('ward') || q.includes('admit')) {
        reply = '🛏️ **Current Bed Availability at AIIA:**\n\n• General Ward A: 8/20 available\n• Detoxification & Wellness Wing: 3/10 available\n• Private Rooms: 2/8 available\n• ICU / Emergency: 1/6 available\n\nTo request admission, please contact the reception or book an appointment with your doctor first.';
      }
      // Doctor queries
      else if (q.includes('doctor') || q.includes('specialist') || q.includes('physician')) {
        reply = '👨‍⚕️ **Available Doctors at AIIA Today:**\n\n• Dr. Ananya Iyer – Kayachikitsa (General Medicine)\n• Dr. Ramesh Kumar – Detoxification & Cleanse Therapy\n• Dr. Priya Sharma – Detoxification & Rejuvenation Therapy\n• Dr. Vikram Singh – Shalya Tantra (Surgery)\n• Dr. Meera Joshi – Integrative Medicine\n• Dr. Ahmed Khan – Emergency Medicine\n\nUse "Book Appointment" in the sidebar to schedule a visit.';
      }
      // Symptom queries
      else if (q.includes('fever') || q.includes('cough') || q.includes('pain') || q.includes('headache') || q.includes('nausea') || q.includes('vomit')) {
        reply = '⚕️ Thank you for sharing your symptoms. While I can provide general guidance, please note I am not a substitute for professional medical advice.\n\n**Common first steps:**\n• Stay hydrated – drink warm water with ginger\n• Rest adequately\n• Monitor your temperature\n• Avoid self-medicating with strong drugs\n\n⚠️ **Seek immediate care if you experience:** Difficulty breathing, chest pain, high fever (>103°F), confusion, or severe vomiting.\n\nWould you like to book an appointment with a doctor?';
      }
      // Appointment queries
      else if (q.includes('appoint') || q.includes('book') || q.includes('visit') || q.includes('consult')) {
        reply = '📅 **To book an appointment:**\n\n1. Click "Book Appointment" in the left sidebar\n2. Select your department\n3. Choose your doctor\n4. Pick a date and time slot\n5. Confirm – you will receive an OPD token\n\nAlternatively, I can guide you to the right department based on your symptoms. What health issue are you facing?';
      }
      // Ayurvedic tips
      else if (q.includes('ayurveda') || q.includes('ayush') || q.includes('tip') || q.includes('health')) {
        reply = '🌿 **Ayurvedic Daily Health Tips:**\n\n• 🌅 Wake up before sunrise (Brahma Muhurta)\n• 💧 Drink 2 glasses of warm water on empty stomach\n• 🫚 Oil pulling with sesame oil for oral health\n• 🧘 Practice Pranayama for 15 minutes\n• 🍵 Herbal teas: Tulsi + Ginger + Black Pepper\n• 🥗 Eat according to your Prakriti (body constitution)\n• 🌙 Sleep before 10 PM for optimal Ojas\n\nWould you like to know your Prakriti? Visit the Ayurvedic Assessment section.';
      }
      // Operation theatre
      else if (q.includes('operation') || q.includes('surgery') || q.includes('theatre') || q.includes('ot')) {
        reply = '🏥 **Operation Theatre (OT) at AIIA:**\n\n• OT 1 – General Surgery & Wound Care\n• OT 2 – Detoxification & Specialized Rejuvenation Procedures\n• OT 3 – Emergency / Minor Procedures\n\n**Next available slots:** Contact Dr. Vikram Singh (Surgery)\n\n⚠️ OT booking requires prior consultation and doctor\'s recommendation. Please book an appointment first.';
      }
      // Default
      else {
        reply = 'I understand you need help with that. Here are some things I can assist with:\n\n• Type a **medicine name** to know its uses, dosage and side effects\n• Type **"doctors"** to see available specialists\n• Type **"beds"** to check ward availability\n• Type **"appointment"** for booking guidance\n• Type **"ayurveda tips"** for daily health advice\n\nFor complex medical queries, please consult with a doctor through Online Consultation.';
      }

      addMsg('ai', reply);
      setLoading(false);
    }, 800);
  };

  const searchMedicines = () => {
    const q = medQuery.toLowerCase();
    setMedResults(MEDICINE_DB.filter(m =>
      m.name.toLowerCase().includes(q) || m.uses.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)
    ));
  };

  return (
    <div className="p-4">
      <div className="d-flex align-items-center gap-2 mb-4">
        <i className="bi bi-robot text-primary fs-4"></i>
        <div>
          <h5 className="fw-bold mb-0">AI Health Assistant</h5>
          <div className="text-muted small">Ask anything about health, medicines, doctors or appointments</div>
        </div>
      </div>

      <div className="row g-4">
        {/* Chat */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 d-flex flex-column" style={{ height: '500px' }}>
            <div className="p-3 border-bottom d-flex align-items-center gap-2" style={{ background: '#f8f9fa', borderRadius: '16px 16px 0 0' }}>
              <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center" style={{ width: 36, height: 36 }}>
                <i className="bi bi-robot text-white"></i>
              </div>
              <div>
                <div className="fw-semibold small">MediCase AI</div>
                <div className="text-success" style={{ fontSize: '11px' }}>● Online</div>
              </div>
            </div>

            <div className="flex-grow-1 p-3 overflow-auto" style={{ background: '#fafafa' }}>
              {messages.map((m, i) => (
                <div key={i} className={`d-flex mb-3 ${m.from === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                  <div className={`p-3 rounded-3 small ${m.from === 'user' ? 'bg-primary text-white' : 'bg-white border shadow-sm'}`}
                    style={{ maxWidth: '80%', whiteSpace: 'pre-line' }}>
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="d-flex gap-1 p-2">
                  {[0, 0.2, 0.4].map((d, i) => (
                    <div key={i} className="rounded-circle bg-primary" style={{ width: 8, height: 8, animation: `pulse 1s ${d}s infinite` }} />
                  ))}
                </div>
              )}
            </div>

            <div className="p-3 border-top">
              <div className="d-flex gap-2">
                <input className="form-control form-control-sm" placeholder="Ask about medicines, symptoms, doctors, beds..."
                  value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()} />
                <button className="btn btn-primary btn-sm px-3" onClick={handleSend}>
                  <i className="bi bi-send-fill"></i>
                </button>
              </div>
              <div className="d-flex flex-wrap gap-1 mt-2">
                {['Available doctors?', 'Bed availability', 'Ashwagandha uses', 'Ayurveda tips'].map(s => (
                  <button key={s} className="btn btn-outline-secondary btn-sm py-0" style={{ fontSize: '11px' }}
                    onClick={() => { setInput(s); }}>{s}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Medicine Search */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h6 className="fw-bold mb-3"><i className="bi bi-capsule me-2 text-success"></i>Medicine Information Search</h6>
            <div className="input-group mb-3">
              <input className="form-control form-control-sm" placeholder="Search medicine name or symptom..."
                value={medQuery} onChange={e => setMedQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && searchMedicines()} />
              <button className="btn btn-success btn-sm" onClick={searchMedicines}><i className="bi bi-search"></i></button>
            </div>

            {medResults.length > 0 ? (
              <div style={{ maxHeight: '380px', overflowY: 'auto' }}>
                {medResults.map((m, i) => (
                  <div key={i} className="card border-0 bg-light rounded-3 p-3 mb-2 small">
                    <div className="d-flex justify-content-between align-items-start mb-1">
                      <span className="fw-bold text-dark">{m.name}</span>
                      <span className={`badge ${m.available ? 'bg-success' : 'bg-danger'}`} style={{ fontSize: '10px' }}>
                        {m.available ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                    <div className="text-muted mb-1" style={{ fontSize: '11px' }}>{m.generic} · {m.category}</div>
                    <div className="mb-1"><strong>Uses:</strong> {m.uses}</div>
                    <div className="mb-1"><strong>Dosage:</strong> {m.dosage}</div>
                    <div className="text-warning-emphasis"><i className="bi bi-exclamation-triangle me-1"></i>{m.sideEffects}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <div className="text-muted small text-center py-3">Search a medicine to see detailed information</div>
                <div className="mt-2">
                  <div className="small fw-semibold text-secondary mb-2">Common Searches:</div>
                  <div className="d-flex flex-wrap gap-1">
                    {['Ashwagandha', 'Triphala', 'Brahmi', 'Metformin', 'Neem', 'Tulsi'].map(m => (
                      <button key={m} className="btn btn-outline-secondary btn-sm py-0" style={{ fontSize: '11px' }}
                        onClick={() => { setMedQuery(m); setMedResults(MEDICINE_DB.filter(d => d.name === m)); }}>
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
