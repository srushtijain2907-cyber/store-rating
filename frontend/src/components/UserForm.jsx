import { useState } from 'react';
import { Field, PasswordStrength } from './ui.jsx';
import { validate } from '../utils/validators';

// Shared by the public sign-up page and the admin "Add user" dialog
export default function UserForm({ withRole = false, submitLabel, onSubmit, onCancel }) {
  const [v, setV] = useState({ name: '', email: '', address: '', password: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const keys = ['name', 'email', 'address', 'password'];

  const set = (k) => (e) => {
    setV((s) => ({ ...s, [k]: e.target.value }));
    if (errors[k]) setErrors((s) => ({ ...s, [k]: '' }));
  };
  const blur = (k) => () => setErrors((s) => ({ ...s, ...validate(v, [k]), ...(validate(v, [k])[k] ? {} : { [k]: '' }) }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(v, keys);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); setFormError('');
    try { await onSubmit(v); }
    catch (err) { setErrors(err.fields || {}); setFormError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} noValidate className="form">
      <Field label="Full name" error={errors.name} count={v.name.trim().length} max={60} hint="20 to 60 characters">
        <input value={v.name} onChange={set('name')} onBlur={blur('name')} autoComplete="name" placeholder="e.g. Anjali Gupta Regular Customer" />
      </Field>
      <Field label="Email" error={errors.email}>
        <input type="email" value={v.email} onChange={set('email')} onBlur={blur('email')} autoComplete="email" placeholder="you@example.com" />
      </Field>
      <Field label="Address" error={errors.address} count={v.address.length} max={400}>
        <textarea rows="3" value={v.address} onChange={set('address')} onBlur={blur('address')} placeholder="Street, area, city, PIN" />
      </Field>
      <Field label="Password" error={errors.password} hint="8 to 16 characters, one uppercase letter and one special character">
        <input type="password" value={v.password} onChange={set('password')} onBlur={blur('password')} autoComplete="new-password" />
        <PasswordStrength value={v.password} />
      </Field>
      {withRole && (
        <Field label="Role" error={errors.role}>
          <select value={v.role} onChange={set('role')}>
            <option value="user">Normal User</option>
            <option value="owner">Store Owner</option>
            <option value="admin">System Administrator</option>
          </select>
        </Field>
      )}
      {formError && !Object.keys(errors).some((k) => errors[k]) && <p className="form-error" role="alert">{formError}</p>}
      <div className="form-actions">
        {onCancel && <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>}
        <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  );
}
