import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Check, Clock3, MapPin, Stethoscope, Video } from 'lucide-react';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const localToday = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [bookedNo, setBookedNo] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/doctors')
      .then(result => { if (active) setDoctors(result.data); })
      .catch(requestError => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const selectedDoctor = doctors.find(doctor => doctor._id === doctorId);
  const payableFee = useMemo(() => {
    if (!selectedDoctor) return 0;
    return visitType === 'video' ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee;
  }, [selectedDoctor, visitType]);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBookedNo('');
    setBusy(true);
    try {
      const result = await apiRequest('/appointments', {
        method: 'POST', token,
        body: JSON.stringify({ doctorId, date, timeSlot, visitType })
      });
      setBookedNo(result.data.appointmentNo);
      setDate('');
      setTimeSlot('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="page-heading">
        <span className="eyebrow">YOUR CARE, YOUR WAY</span>
        <h1>Book an appointment</h1>
        <p>Choose a specialist and a time that works for you.</p>
      </section>
      <div className="booking-layout">
        <form className="booking-form surface-card" onSubmit={submit}>
          <div className="section-title"><span className="step-number">01</span><div><h2>Choose your specialist</h2><p>Start with the care you need.</p></div></div>
          {loading ? <div className="doctor-loading">Loading specialists…</div> : <div className="doctor-options">
            {doctors.filter(doctor => doctor.isAvailable).map(doctor => (
              <button className={`doctor-option ${doctorId === doctor._id ? 'chosen' : ''}`} type="button" key={doctor._id} onClick={() => { setDoctorId(doctor._id); setBookedNo(''); }}>
                <span className="doctor-option-icon"><Stethoscope size={19} /></span>
                <span className="doctor-option-copy"><strong>{doctor.name}</strong><small>{doctor.specialization}</small></span>
                <span className="doctor-price">₹{doctor.consultationFee}</span>
                {doctorId === doctor._id && <Check className="doctor-selected-check" size={17} />}
              </button>
            ))}
            {!doctors.some(doctor => doctor.isAvailable) && !error && <p className="inline-note">No specialists are available right now.</p>}
          </div>}

          <div className="form-divider" />
          <div className="section-title"><span className="step-number">02</span><div><h2>Pick a date and time</h2><p>Choose a date and one of the available time slots.</p></div></div>
          <div className="date-slot-grid">
            <label className="field-label">Date<div className="input-icon-wrap"><CalendarDays size={17} /><input type="date" min={localToday} required value={date} onChange={event => { setDate(event.target.value); setBookedNo(''); }} /></div></label>
            <label className="field-label">Time slot<div className="input-icon-wrap"><Clock3 size={17} /><select required value={timeSlot} onChange={event => setTimeSlot(event.target.value)}><option value="">Select a time</option>{TIME_SLOTS.map(slot => <option key={slot} value={slot}>{slot}</option>)}</select></div></label>
          </div>

          <div className="form-divider" />
          <div className="section-title"><span className="step-number">03</span><div><h2>How would you like to meet?</h2><p>Choose an in-clinic or video consultation.</p></div></div>
          <div className="visit-options">
            <button type="button" className={`visit-option ${visitType === 'in-person' ? 'chosen' : ''}`} onClick={() => setVisitType('in-person')}><MapPin size={19} /><span><strong>In person</strong><small>Visit the clinic</small></span></button>
            <button type="button" className={`visit-option ${visitType === 'video' ? 'chosen' : ''}`} onClick={() => setVisitType('video')}><Video size={19} /><span><strong>Video visit</strong><small>Meet from anywhere</small></span></button>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          {bookedNo && <div className="success-message" role="status"><Check size={18} /><span>Appointment booked. Your reference is <strong>{bookedNo}</strong>.</span></div>}
          <button className="button button-primary booking-submit" type="submit" disabled={busy || loading || !selectedDoctor}>{busy ? 'Booking…' : 'Confirm appointment'}{!busy && <ArrowRight size={17} />}</button>
        </form>

        <aside className="booking-aside">
          <div className="summary-card surface-card">
            <span className="eyebrow">APPOINTMENT SUMMARY</span>
            <h2>Your visit</h2>
            <div className="summary-doctor"><span className="summary-icon"><Stethoscope size={20} /></span><div><strong>{selectedDoctor?.name || 'Select a specialist'}</strong><small>{selectedDoctor?.specialization || 'Your care starts here'}</small></div></div>
            <div className="summary-row"><span>Appointment</span><strong>{date ? new Date(`${date}T00:00:00`).toLocaleDateString('en-GB') : 'Choose a date'}</strong></div>
            <div className="summary-row"><span>Time</span><strong>{timeSlot || 'Choose a slot'}</strong></div>
            <div className="summary-row"><span>Visit type</span><strong>{visitType === 'video' ? 'Video consultation' : 'In-person'}</strong></div>
            <div className="summary-total"><span>Payable fee</span><strong>₹{payableFee.toLocaleString('en-IN')}</strong></div>
            {visitType === 'video' && selectedDoctor && <p className="video-saving">Video visits are 20% less than an in-person consultation.</p>}
          </div>
          <div className="care-note"><ShieldCheckIcon /><p>Your appointment details are handled securely and only shared with your care team.</p></div>
        </aside>
      </div>
    </main>
  );
}

function ShieldCheckIcon() {
  return <span className="care-note-icon"><Check size={17} /></span>;
}
