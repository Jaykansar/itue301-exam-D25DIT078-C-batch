import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let ignore = false;
    async function loadDoctors() {
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const data = await res.json();
        if (!ignore && res.ok && Array.isArray(data.doctors)) {
          setDoctors(data.doctors);
          const firstAvailable = data.doctors.find((d) => d.isAvailable);
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } finally {
        if (!ignore) setLoadingDoctors(false);
      }
    }
    loadDoctors();
    return () => {
      ignore = true;
    };
  }, []);

  // Derived during render from selected doctor and visitType (not stored in state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage('Booking submission will be wired in Task 2.');
  };

  return (
    <div className="page-container">
      <div className="card form-card">
        <h2 style={{ marginTop: 0, color: 'var(--primary)' }}>Book an Appointment</h2>

        {message && <div className="alert alert-success">{message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="doctor">Select Doctor</label>
            <select
              id="doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              disabled={loadingDoctors}
              required
            >
              <option value="">
                {loadingDoctors ? 'Loading doctors...' : '-- Choose a doctor --'}
              </option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                  {doc.name} ({doc.specialization}) — ₹{doc.consultationFee}
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              value={date}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="timeSlot">Time Slot</label>
            <select
              id="timeSlot"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="visitType">Visit Type</label>
            <select
              id="visitType"
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
              required
            >
              <option value="in-person">In-Person (Full Fee)</option>
              <option value="video">Video Consultation (20% Off)</option>
            </select>
          </div>

          <div className="fee-banner">Payable fee: ₹{payableFee}</div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Confirm Booking
          </button>
        </form>
      </div>
    </div>
  );
}

export default BookAppointmentPage;
