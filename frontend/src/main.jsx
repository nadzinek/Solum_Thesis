import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './index.css';
import AppLayout from './components/AppLayout.jsx';
import Landing from './pages/Landing.jsx';
import { Login, Register } from './pages/Auth.jsx';
import Overview from './pages/Overview.jsx';
import History from './pages/History.jsx';
import Unit from './pages/Unit.jsx';
import Settings from './pages/Settings.jsx';
import Help from './pages/Help.jsx';

// old addresses from the first version, so saved links still land somewhere sensible
const MOVED = { dashboard: 'overview', controls: 'overview', alerts: 'history', graphs: 'history', logs: 'history',
  batch: 'overview', device: 'unit', disconnected: 'overview', profile: 'settings', users: 'settings' };
//test-this shit
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<AppLayout />}>
          <Route path="/overview" element={<Overview />} />
          <Route path="/history" element={<History />} />
          <Route path="/unit" element={<Unit />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/help" element={<Help />} />
        </Route>
        {Object.entries(MOVED).map(([from, to]) => <Route key={from} path={`/${from}`} element={<Navigate to={`/${to}`} replace />} />)}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
