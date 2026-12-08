function DoctorPanel() {
  return (
    <div className="page-container">
      <div className="card">
        <h2 style={{ marginTop: 0, color: 'var(--primary)' }}>
          Doctor Consultation Panel
        </h2>
        <p style={{ color: 'var(--muted)' }}>
          Manage daily clinic queue and advance appointment statuses
          (booked &rarr; checked-in &rarr; in-consultation &rarr; completed).
        </p>
        <div
          style={{
            marginTop: '1rem',
            padding: '1.25rem',
            border: '1px dashed var(--border)',
            borderRadius: '8px',
            background: '#f8fafc',
          }}
        >
          <strong>Status Update Workspace (Placeholder)</strong>
          <p style={{ margin: '0.5rem 0 0', fontSize: '0.92rem', color: '#475569' }}>
            Use <code>PATCH /api/v1/appointments/:id/status</code> or{' '}
            <code>PATCH /api/v1/doctors/:id</code> to update consultation status and
            doctor availability.
          </p>
        </div>
      </div>
    </div>
  );
}

export default DoctorPanel;
