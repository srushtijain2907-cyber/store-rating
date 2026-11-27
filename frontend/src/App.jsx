import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth, homeFor } from './auth.jsx';
import Layout from './components/Layout.jsx';
import { Spinner } from './components/ui.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import AdminStores from './pages/AdminStores.jsx';
import UserStores from './pages/UserStores.jsx';
import OwnerDashboard from './pages/OwnerDashboard.jsx';
import ChangePassword from './pages/ChangePassword.jsx';

function Guard({ roles, children }) {
  const { user, booting } = useAuth();
  if (booting) return <Spinner full />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}

function Public({ children }) {
  const { user, booting } = useAuth();
  if (booting) return <Spinner full />;
  return user ? <Navigate to={homeFor(user.role)} replace /> : children;
}

const Home = () => { const { user } = useAuth(); return <Navigate to={user ? homeFor(user.role) : '/login'} replace />; };

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Public><Login /></Public>} />
      <Route path="/signup" element={<Public><Signup /></Public>} />
      <Route element={<Guard><Layout /></Guard>}>
        <Route path="/admin" element={<Guard roles={['admin']}><AdminDashboard /></Guard>} />
        <Route path="/admin/users" element={<Guard roles={['admin']}><AdminUsers /></Guard>} />
        <Route path="/admin/stores" element={<Guard roles={['admin']}><AdminStores /></Guard>} />
        <Route path="/stores" element={<Guard roles={['user']}><UserStores /></Guard>} />
        <Route path="/owner" element={<Guard roles={['owner']}><OwnerDashboard /></Guard>} />
        <Route path="/password" element={<ChangePassword />} />
      </Route>
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
