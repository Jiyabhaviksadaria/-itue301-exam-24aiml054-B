import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookAppointmentPage from './pages/BookAppointmentPage.jsx';
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'));

function DoctorFallback() {
  return <main className="page-shell"><div className="loading-panel">Opening your care workspace…</div></main>;
}

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/book" element={<ProtectedRoute allowedRoles={['patient']}><BookAppointmentPage /></ProtectedRoute>} />
        <Route path="/my-appointments" element={<ProtectedRoute allowedRoles={['patient']}><MyAppointmentsPage /></ProtectedRoute>} />
        <Route path="/doctor" element={<ProtectedRoute allowedRoles={['doctor']}><Suspense fallback={<DoctorFallback />}><DoctorPanel /></Suspense></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
