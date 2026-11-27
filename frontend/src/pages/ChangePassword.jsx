import { useState } from 'react';
import { api } from '../api';
import { Field, PageHead, PasswordStrength, useToast } from '../components/ui.jsx';
import { rules } from '../utils/validators';

export default function ChangePassword() {
  const toast = useToast();
  const [v, setV] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!v.currentPassword) errs.currentPassword = 'Current password is required';
    const pe = rules.password(v.newPassword);
    if (pe) errs.newPassword = pe;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await api('/auth/password', { method: 'PUT', body: v });
      toast.success('Password updated');
      setV({ currentPassword: '', newPassword: '' });
    } catch (err) { setErrors(err.fields?.currentPassword || err.fields?.newPassword ? err.fields : { currentPassword: err.message }); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHead title="Change password" sub="Pick something only you know." />
      <form className="card form narrow" onSubmit={submit} noValidate>
        <Field label="Current password" error={errors.currentPassword}>
          <input type="password" value={v.currentPassword} autoComplete="current-password" onChange={(e) => setV({ ...v, currentPassword: e.target.value })} />
        </Field>
        <Field label="New password" error={errors.newPassword} hint="8 to 16 characters, one uppercase letter and one special character">
          <input type="password" value={v.newPassword} autoComplete="new-password" onChange={(e) => setV({ ...v, newPassword: e.target.value })} />
          <PasswordStrength value={v.newPassword} />
        </Field>
        <div className="form-actions"><button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button></div>
      </form>
    </>
  );
}
