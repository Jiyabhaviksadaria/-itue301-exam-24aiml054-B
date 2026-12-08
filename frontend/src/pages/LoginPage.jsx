import { useState } from 'react';
import { ArrowRight, CalendarCheck2, HeartPulse, ShieldCheck, Stethoscope } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={user.role === 'doctor' ? '/doctor' : '/book'} replace />;

  function changeMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const authenticatedUser = mode === 'login'
        ? await login({ email: form.email, password: form.password })
        : await register({ name: form.name, email: form.email, password: form.password, ...(form.phone ? { phone: form.phone } : {}) });
      navigate(authenticatedUser.role === 'doctor' ? '/doctor' : '/book', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <div className="story-content">
          <div className="story-label"><span className="label-line" /> CARE, MADE CLOSER</div>
          <h1>Your health deserves<br />a little more <em>care.</em></h1>
          <p className="story-copy">Find the right specialist and make time for what matters: feeling better.</p>
          <div className="story-highlights">
            <div><span className="highlight-icon"><CalendarCheck2 size={18} /></span><span><strong>Appointments on your terms</strong><small>Choose a time that works for you</small></span></div>
            <div><span className="highlight-icon"><HeartPulse size={18} /></span><span><strong>Care from trusted specialists</strong><small>Thoughtful support, every step</small></span></div>
          </div>
        </div>
        <div className="story-note"><ShieldCheck size={16} /> Your care details stay private</div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <span className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</span>
          <h2>{mode === 'login' ? 'Sign in to MediSlot' : 'Create your account'}</h2>
          <p className="form-intro">{mode === 'login' ? 'Your next step to better care starts here.' : 'A few details and you’re ready to book.'}</p>
          <div className="auth-tabs" role="tablist" aria-label="Account access">
            <button role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'selected' : ''} onClick={() => changeMode('login')} type="button">Sign in</button>
            <button role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'selected' : ''} onClick={() => changeMode('register')} type="button">Create account</button>
          </div>
          <form className="auth-form" onSubmit={submit}>
            {mode === 'register' && <label>Full name<input autoComplete="name" required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="Your name" /></label>}
            <label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></label>
            {mode === 'register' && <label>Phone number <span className="optional-label">Optional</span><input type="tel" inputMode="numeric" pattern="[0-9]{10}" autoComplete="tel" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} placeholder="10-digit mobile number" /></label>}
            <label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={6} required value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} placeholder="Enter your password" /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-primary auth-submit" type="submit" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}{!busy && <ArrowRight size={17} />}
            </button>
          </form>
          <p className="auth-footnote"><Stethoscope size={15} /> Doctor? Sign in with your clinic account.</p>
        </div>
        <div className="auth-bottom">© MediSlot <span>Care that fits your life.</span></div>
      </section>
    </main>
  );
}
