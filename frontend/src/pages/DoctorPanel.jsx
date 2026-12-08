import { CalendarClock, ClipboardList, Stethoscope } from 'lucide-react';

export default function DoctorPanel() {
  return (
    <main className="page-shell doctor-workspace">
      <section className="doctor-welcome">
        <span className="eyebrow">CLINIC WORKSPACE</span>
        <h1>Your care workspace</h1>
        <p>Welcome to your MediSlot doctor portal.</p>
      </section>
      <section className="workspace-placeholder surface-card">
        <span className="workspace-icon"><Stethoscope size={24} /></span>
        <h2>Appointment management</h2>
        <p>Appointment status updates will appear here once a doctor appointment-list API is available.</p>
        <div className="workspace-capabilities"><span><CalendarClock size={17} /> Appointment schedule</span><span><ClipboardList size={17} /> Visit status</span></div>
      </section>
    </main>
  );
}
