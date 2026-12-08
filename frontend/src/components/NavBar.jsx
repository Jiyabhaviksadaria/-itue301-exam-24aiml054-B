import { Activity, ArrowUpRight, CalendarDays, LogOut, Stethoscope } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <header className="site-header">
      <div className="nav-inner">
        <Link className="brand" to={user?.role === 'doctor' ? '/doctor' : user ? '/book' : '/'} aria-label="MediSlot home">
          <span className="brand-mark"><Activity size={19} strokeWidth={2.2} /></span>
          <span>MediSlot</span>
        </Link>
        {user ? (
          <>
            <nav className="main-nav" aria-label="Main navigation">
              {user.role === 'doctor' ? (
                <NavLink to="/doctor" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}><Stethoscope size={16} /> Workspace</NavLink>
              ) : <>
                <NavLink to="/book" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}><CalendarDays size={16} /> Book a visit</NavLink>
                <NavLink to="/my-appointments" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>My appointments</NavLink>
              </>}
            </nav>
            <div className="nav-account">
              <span className="avatar-small" aria-hidden="true">{user.name?.charAt(0)?.toUpperCase()}</span>
              <span className="nav-name">{user.name}</span>
              <button className="icon-button" type="button" onClick={handleLogout} aria-label="Log out" title="Log out"><LogOut size={17} /></button>
            </div>
          </>
        ) : <Link className="nav-signin" to="/"><span>Patient portal</span><ArrowUpRight size={15} /></Link>}
      </div>
    </header>
  );
}
