import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/auth/Login';
import Guard from './routes/Guard';
import AppShell from './components/layout/AppShell';
import Dashboard from './pages/company/Dashboard';
import Preclearance from './pages/compliance/Preclearance';
import Audit from './pages/compliance/Audit';
import { Designated, Disclosures, Employees, Notifications, Restricted, Upsi, Windows } from './pages/company/Workspace';
import Reports from './pages/reports/Reports';
import Subscription from './pages/settings/Subscription';
import Platform from './pages/platform/Platform';
import { DemoRequest, Features, Home, MarketingLayout, Pricing, Solutions } from './pages/marketing/Marketing';

export default function App() {
  return (<Routes>
    <Route element={<MarketingLayout />}><Route path="/" element={<Home />} /><Route path="/features" element={<Features />} /><Route path="/solutions" element={<Solutions />} /><Route path="/pricing" element={<Pricing />} /><Route path="/demo" element={<DemoRequest />} /></Route>
    <Route path="/login" element={<Login />} />
    <Route path="/app" element={<Guard><AppShell /></Guard>}>
      <Route index element={<Dashboard />} /><Route path="platform" element={<Platform />} /><Route path="employees" element={<Employees />} /><Route path="designated-persons" element={<Designated />} />
      <Route path="trading-windows" element={<Windows />} /><Route path="preclearance" element={<Preclearance />} /><Route path="upsi" element={<Upsi />} /><Route path="disclosures" element={<Disclosures />} />
      <Route path="restricted" element={<Restricted />} /><Route path="audit" element={<Audit />} /><Route path="reports" element={<Reports />} /><Route path="subscription" element={<Subscription />} /><Route path="notifications" element={<Notifications />} />
    </Route><Route path="*" element={<Navigate to="/" replace />} /></Routes>);
}
