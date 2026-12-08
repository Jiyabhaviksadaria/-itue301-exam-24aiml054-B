import { useCallback, useEffect, useState } from 'react';
import { CalendarPlus, SearchX } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../services/api.js';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [visitFilter, setVisitFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest('/appointments/my', { token });
      setAppointments(result.data);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => { loadAppointments(); }, [loadAppointments]);

  async function cancelAppointment(appointmentNo) {
    const appointment = appointments.find(item => item.appointmentNo === appointmentNo);
    if (!appointment) return;
    setError('');
    try {
      const result = await apiRequest(`/appointments/${appointment._id}/cancel`, { method: 'PATCH', token });
      setAppointments(current => current.map(item => item._id === result.data._id
        ? { ...result.data, doctorId: item.doctorId }
        : item));
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else setError(requestError.message);
    }
  }

  const visibleAppointments = appointments.filter(appointment =>
    (statusFilter === 'all' || appointment.status === statusFilter) &&
    (visitFilter === 'all' || appointment.visitType === visitFilter)
  );

  return (
    <main className="page-shell">
      <section className="appointments-heading page-heading-row">
        <div><span className="eyebrow">YOUR CARE, IN ONE PLACE</span><h1>My appointments</h1><p>Keep track of upcoming visits and your care history.</p></div>
        <Link className="button button-primary" to="/book"><CalendarPlus size={17} /> Book a visit</Link>
      </section>
      <section className="appointments-content">
        <div className="filter-bar">
          <label>Status<select aria-label="Filter by status" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option value="all">All statuses</option><option value="booked">Booked</option><option value="checked-in">Checked in</option><option value="in-consultation">In consultation</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>
          <label>Visit type<select aria-label="Filter by visit type" value={visitFilter} onChange={event => setVisitFilter(event.target.value)}><option value="all">All visit types</option><option value="in-person">In person</option><option value="video">Video</option></select></label>
          <span className="result-count">{visibleAppointments.length} {visibleAppointments.length === 1 ? 'appointment' : 'appointments'}</span>
        </div>
        {error && <div className="error-panel" role="alert"><p>{error}</p><button className="text-button" onClick={loadAppointments} type="button">Try again</button></div>}
        {loading ? <div className="appointment-grid" aria-label="Loading appointments"><div className="appointment-skeleton" /><div className="appointment-skeleton" /></div> : !error && visibleAppointments.length ? (
          <div className="appointment-grid">{visibleAppointments.map(appointment => (
            <AppointmentCard key={appointment._id} appointmentNo={appointment.appointmentNo} doctorName={appointment.doctorId?.name} specialization={appointment.doctorId?.specialization} date={appointment.date} timeSlot={appointment.timeSlot} visitType={appointment.visitType} status={appointment.status} fee={appointment.fee} onCancel={cancelAppointment} />
          ))}</div>
        ) : !error ? <div className="empty-state"><span className="empty-icon"><SearchX size={25} /></span><h2>{appointments.length ? 'No appointments match these filters' : 'No appointments yet'}</h2><p>{appointments.length ? 'Try adjusting the selected filters.' : 'When you book a visit, you’ll find the details here.'}</p>{!appointments.length && <Link className="button button-primary" to="/book">Find a specialist</Link>}</div> : null}
      </section>
    </main>
  );
}
