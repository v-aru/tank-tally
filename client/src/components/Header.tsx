import { NavLink, useParams } from 'react-router-dom';
import ExportControls from './ExportControls';

export default function Header() {
  const { month } = useParams();

  return (
    <header>
      <h1>⛽ Tank Tally</h1>
      <nav>
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
          Dashboard
        </NavLink>
        <NavLink to="/add" className={({ isActive }) => (isActive ? 'active' : '')}>
          Add Bill
        </NavLink>
        <ExportControls month={month} />
      </nav>
    </header>
  );
}
