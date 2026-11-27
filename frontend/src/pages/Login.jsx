import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { Field, Stars } from '../components/ui.jsx';

const DEMO = [
  ['System Administrator', 'admin@roxiler.com', 'Admin@1234'],
  ['Store Owner', 'owner@roxiler.com', 'Password@123'],
  ['Normal User', 'user@roxiler.com', 'Password@123'],
];

export default function Login() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await login(form); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <section className="auth-hero">
        <div className="brand"><span className="brand-mark">★</span>Rated</div>
        <h1>Find the stores people actually love.</h1>
        <p>Rate the places you visit from 1 to 5, see what everyone else thinks, and keep your own scores up to date.</p>
        <div className="hero-sample">
          <div><strong>Brewhouse Coffee Roasters Pune</strong><small>12 Koregaon Park, Pune</small></div>
          <Stars value={4.5} size={20} showNumber />
        </div>
        <div className="demo">
          <p>Try a demo account</p>
          {DEMO.map(([role, email, password]) => (
            <button key={role} type="button" onClick={() => setForm({ email, password })}>
              <b>{role}</b><span>{email}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="auth-panel">
        <form onSubmit={submit} className="form auth-form" noValidate>
          <h2>Welcome back</h2>
          <p className="muted">Log in to rate stores or manage the platform.</p>
          <Field label="Email"><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" /></Field>
          <Field label="Password"><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" /></Field>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn primary block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
          <p className="switch">New here? <Link to="/signup">Create an account</Link></p>
        </form>
      </section>
    </div>
  );
}
