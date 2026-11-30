import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AddBill from './pages/AddBill';
import MonthView from './pages/MonthView';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/add" element={<AddBill />} />
        <Route path="/month/:month" element={<MonthView />} />
        {/* Catches stale bookmarks/links from the pre-React multi-page app (e.g. /index.html). */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
