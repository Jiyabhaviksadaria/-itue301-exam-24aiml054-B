import { CalendarDays, Clock3, MapPin, Stethoscope, Video } from 'lucide-react';

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
}

function titleCase(value = '') {
  return value.replaceAll('-', ' ').replace(/\b\w/g, letter => letter.toUpperCase());
}

export default function AppointmentCard({ appointmentNo, doctorName, specialization, date, timeSlot, visitType, status, fee, onCancel }) {
  return (
    <article className="appointment-card">
      <div className="appointment-topline">
        <span className="appointment-number">{appointmentNo}</span>
        <span className={`status-badge status-${status}`}>{titleCase(status)}</span>
      </div>
      <div className="appointment-main">
        <div className="doctor-avatar"><Stethoscope size={20} className="stethoscope-mark" /></div>
        <div className="doctor-info">
          <h3>{doctorName || 'Doctor'}</h3>
          <p>{specialization || 'Consultation'}</p>
        </div>
        {visitType === 'video' && <span className="video-tag"><Video size={14} /> Video</span>}
      </div>
      <div className="appointment-details">
        <span><CalendarDays size={16} />{formatDate(date)}</span>
        <span><Clock3 size={16} />{timeSlot}</span>
        <span>{visitType === 'video' ? <Video size={16} /> : <MapPin size={16} />}{titleCase(visitType)}</span>
      </div>
      <div className="appointment-footer">
        <span className="fee-label">Consultation fee</span>
        <strong>₹{fee}</strong>
      </div>
      {status === 'booked' && <button className="text-button cancel-button" type="button" onClick={() => onCancel(appointmentNo)}>Cancel appointment</button>}
    </article>
  );
}
