import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth, roleLabel } from '../auth.jsx';

const NAV = {
  admin: [['/admin', 'Dashboard'], ['/admin/users', 'Users'], ['/admin/stores', 'Stores']],
  user: [['/stores', 'Browse stores']],
  owner: [['/owner', 'My store']],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const out = () => { logout(); navigate('/login'); };
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><span className="brand-mark">★</span>Rated</div>
        <nav aria-label="Main">
          {NAV[user.role].map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/admin'} className={({ isActive }) => (isActive ? 'active' : '')}>{label}</NavLink>
          ))}
          <NavLink to="/password" className={({ isActive }) => (isActive ? 'active' : '')}>Change password</NavLink>
        </nav>
        <div className="me">
          <div className="avatar" aria-hidden="true">{user.name[0]}</div>
          <div className="me-text"><strong title={user.name}>{user.name}</strong><small>{roleLabel[user.role]}</small></div>
          <button className="btn ghost-light" onClick={out}>Log out</button>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
