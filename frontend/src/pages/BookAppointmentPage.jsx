import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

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
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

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
      } catch {
        if (!ignore) setError('Failed to load doctor list.');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to book appointment');
      }

      setBookedNo(data.appointmentNo || data.appointment?.appointmentNo);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Book an Appointment</h2>
          <p className="page-subtitle">
            Choose a specialist, pick a morning slot, and get instant confirmation.
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-secondary">
          View My Appointments
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {bookedNo && (
        <div className="alert alert-success">
          <span>
            Appointment confirmed! Your Appointment No: <strong>{bookedNo}</strong>
          </span>
          <Link to="/my-appointments" className="btn btn-primary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.84rem' }}>
            Go to My Appointments
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="booking-grid">
        <div className="card">
          <div className="form-group">
            <label>1. Select Doctor</label>
            {loadingDoctors ? (
              <div className="loader-box" style={{ padding: '1.25rem' }}>
                <div className="spinner" />
                <span>Loading available doctors...</span>
              </div>
            ) : (
              <div className="doctor-picker-grid">
                {doctors.map((doc) => (
                  <button
                    key={doc._id}
                    type="button"
                    disabled={!doc.isAvailable}
                    className={`doctor-option ${doctorId === doc._id ? 'selected' : ''}`}
                    onClick={() => setDoctorId(doc._id)}
                  >
                    <div className="doc-name">{doc.name}</div>
                    <div className="doc-spec">{doc.specialization}</div>
                    <div className="doc-fee-row">
                      <span>₹{doc.consultationFee}</span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          color: doc.isAvailable ? '#0d9488' : '#dc2626',
                        }}
                      >
                        {doc.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="date">2. Select Date</label>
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
            <label>3. Select Time Slot</label>
            <div className="slots-grid">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`slot-pill ${timeSlot === slot ? 'selected' : ''}`}
                  onClick={() => setTimeSlot(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>4. Visit Type</label>
            <div className="visit-type-grid">
              <button
                type="button"
                className={`visit-card ${visitType === 'in-person' ? 'selected' : ''}`}
                onClick={() => setVisitType('in-person')}
              >
                <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>In-Person Visit</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                  Clinic consultation (Full fee)
                </div>
              </button>
              <button
                type="button"
                className={`visit-card ${visitType === 'video' ? 'selected' : ''}`}
                onClick={() => setVisitType('video')}
              >
                <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Video Consultation</div>
                <div style={{ fontSize: '0.8rem', color: '#0d9488', fontWeight: 600 }}>
                  Save 20% online
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>Booking Summary</h3>
          <div style={{ fontSize: '0.92rem', color: '#334155', marginBottom: '1rem' }}>
            <div>
              Doctor: <strong>{selectedDoctor ? selectedDoctor.name : 'Not selected'}</strong>
            </div>
            <div>
              Specialty: <strong>{selectedDoctor ? selectedDoctor.specialization : '—'}</strong>
            </div>
            <div>
              Date &amp; Slot: <strong>{date} · {timeSlot}</strong>
            </div>
            <div>
              Visit Type: <strong style={{ textTransform: 'capitalize' }}>{visitType}</strong>
            </div>
          </div>

          <div className="fee-summary-box">
            <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#cbd5e1' }}>
              Consultation Total
            </div>
            <div className="fee-banner">Payable fee: ₹{payableFee}</div>
            <div className="fee-note">
              {selectedDoctor && visitType === 'video'
                ? `Includes 20% video discount off ₹${selectedDoctor.consultationFee}`
                : 'Standard in-clinic consultation fee'}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.75rem' }}
            disabled={submitting || loadingDoctors || !doctorId}
          >
            {submitting ? 'Confirming Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default BookAppointmentPage;
