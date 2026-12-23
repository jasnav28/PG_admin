import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Layout from './layouts/Layout';
import Dashboard from './pages/Dashboard';
import Owners from './pages/Owners';
import Properties from './pages/Properties';
import Plans from './pages/Plans';
import WhatsApp from './pages/WhatsApp';
import Settings from './pages/Settings';

function isAuthed() { return !!localStorage.getItem('accessToken'); }

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={isAuthed() ? <Layout /> : <Navigate to="/login" />}>
        <Route index element={<Dashboard />} />
        <Route path="owners" element={<Owners />} />
        <Route path="properties" element={<Properties />} />
        <Route path="plans" element={<Plans />} />
        <Route path="whatsapp" element={<WhatsApp />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}