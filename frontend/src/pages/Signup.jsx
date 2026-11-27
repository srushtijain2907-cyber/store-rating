import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import UserForm from '../components/UserForm.jsx';

export default function Signup() {
  const { signup } = useAuth();
  return (
    <div className="auth single">
      <section className="auth-panel">
        <div className="auth-form wide-form">
          <div className="brand dark"><span className="brand-mark">★</span>Rated</div>
          <h2>Create your account</h2>
          <p className="muted">Sign up to rate the stores you visit.</p>
          <UserForm submitLabel="Create account" onSubmit={({ name, email, address, password }) => signup({ name, email, address, password })} />
          <p className="switch">Already registered? <Link to="/login">Log in</Link></p>
        </div>
      </section>
    </div>
  );
}
