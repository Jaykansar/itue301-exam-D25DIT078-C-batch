import AppointmentCard from '../components/AppointmentCard';

function MyAppointmentsPage() {
  return (
    <div className="page-container">
      <h2 style={{ color: 'var(--primary)' }}>My Appointments</h2>
      <p style={{ color: 'var(--muted)' }}>
        Appointment list and filters will load from the API in Task 2.
      </p>
      <div className="appointments-grid">
        <AppointmentCard
          appointmentNo="MS-PREVIEW-001"
          doctorName="Dr. Ananya Sharma"
          date="2026-12-10T00:00:00.000Z"
          timeSlot="10:00"
          visitType="video"
          status="booked"
          fee={640}
          onCancel={() => {}}
        />
      </div>
    </div>
  );
}

export default MyAppointmentsPage;
