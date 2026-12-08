import { Navigate, useLocation } from 'react-router-dom';
import { useDemo } from '../store/useDemo';
import { canAccess, homeFor } from '../utils/access';
// Simulated route protection. Frontend-only; not production security.
export default function Guard({ children }: { children: JSX.Element }) {
  const session = useDemo((s) => s.session); const { pathname } = useLocation();
  if (!session) return <Navigate to="/login" replace state={{ from: pathname }} />;
  const p = pathname.replace(/\/$/, '') || '/app';
  if (!canAccess(session.role, p) && !p.includes('/', 5)) return <Navigate to={homeFor(session.role)} replace />;
  return children;
}
