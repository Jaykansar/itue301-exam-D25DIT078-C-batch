import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function DoctorPanel() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [appointmentId, setAppointmentId] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/doctors`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.doctors)) setDoctors(data.doctors);
      })
      .catch(() => {});
  }, []);

  const toggleAvailability = async (id) => {
    setErrorMessage('');
    setStatusMessage('');
    try {
      const res = await fetch(`${API_URL}/doctors/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update availability');
      setDoctors((prev) =>
        prev.map((doc) => (doc._id === data.doctor._id ? data.doctor : doc))
      );
      setStatusMessage(
        `${data.doctor.name} is now ${data.doctor.isAvailable ? 'Available' : 'Unavailable'} (cache invalidated).`
      );
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const advanceStatus = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');
    if (!appointmentId.trim()) return;
    try {
      const res = await fetch(`${API_URL}/appointments/${appointmentId.trim()}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to advance status');
      setStatusMessage(
        `Appointment ${data.appointment.appointmentNo} moved to "${data.appointment.status}".`
      );
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Doctor Consultation Panel</h2>
          <p className="page-subtitle">
            Lazy-loaded doctor workspace for consultation status updates and clinic availability.
          </p>
        </div>
      </div>

      {statusMessage && <div className="alert alert-success">{statusMessage}</div>}
      {errorMessage && <div className="alert alert-error">{errorMessage}</div>}

      <div className="booking-grid">
        <div className="card">
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
            Appointment Status Updates
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
            Forward-only workflow: <code>booked</code> &rarr; <code>checked-in</code> &rarr;{' '}
            <code>in-consultation</code> &rarr; <code>completed</code>.
          </p>
          <form onSubmit={advanceStatus}>
            <div className="form-group">
              <label htmlFor="apptId">Appointment ObjectId</label>
              <input
                id="apptId"
                type="text"
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
                placeholder="Paste appointment _id to advance to next stage"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Advance Next Status
            </button>
          </form>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
            Doctor Availability (Cache-Invalidating)
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {doctors.map((doc) => (
              <div
                key={doc._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.6rem 0.75rem',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  background: 'var(--surface-muted)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{doc.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                    {doc.specialization} · {doc.isAvailable ? 'Available' : 'Unavailable'}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
                  onClick={() => toggleAvailability(doc._id)}
                >
                  Toggle
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DoctorPanel;
