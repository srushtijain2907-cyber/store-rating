import { useState } from 'react';
import { api } from '../api';
import { Empty, Field, Modal, PageHead, SortTh, Spinner, Stars, useDebounce, useFetch, useSort, useToast } from '../components/ui.jsx';
import { validate } from '../utils/validators';

function StoreForm({ onDone, onCancel }) {
  const owners = useFetch('/admin/users', { role: 'owner', sortBy: 'name', order: 'asc' });
  const [v, setV] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { setV({ ...v, [k]: e.target.value }); setErrors({ ...errors, [k]: '' }); };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(v, ['name', 'email', 'address']);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try { await api('/admin/stores', { method: 'POST', body: v }); onDone(); }
    catch (err) { setErrors(err.fields?.name || err.fields?.email || err.fields?.address || err.fields?.ownerId ? err.fields : { name: err.message }); }
    finally { setBusy(false); }
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <Field label="Store name" error={errors.name} count={v.name.trim().length} max={60} hint="20 to 60 characters"><input value={v.name} onChange={set('name')} /></Field>
      <Field label="Store email" error={errors.email}><input type="email" value={v.email} onChange={set('email')} /></Field>
      <Field label="Address" error={errors.address} count={v.address.length} max={400}><textarea rows="3" value={v.address} onChange={set('address')} /></Field>
      <Field label="Store owner" error={errors.ownerId} hint="Optional. Owners see their ratings on their own dashboard.">
        <select value={v.ownerId} onChange={set('ownerId')}>
          <option value="">No owner yet</option>
          {(owners.data || []).map((o) => <option key={o.id} value={o.id}>{o.name} ({o.email})</option>)}
        </select>
      </Field>
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
        <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Add store'}</button>
      </div>
    </form>
  );
}

export default function AdminStores() {
  const toast = useToast();
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sort, onSort] = useSort('name');
  const [adding, setAdding] = useState(false);
  const debounced = useDebounce(filters);
  const { data, loading, error, reload } = useFetch('/admin/stores', { ...debounced, ...sort });
  const f = (k) => ({ value: filters[k], onChange: (e) => setFilters({ ...filters, [k]: e.target.value }) });
  const active = Object.values(filters).some(Boolean);

  return (
    <>
      <PageHead title="Stores" sub="Every registered store and its current rating.">
        <button className="btn primary" onClick={() => setAdding(true)}>Add store</button>
      </PageHead>
      <div className="filters">
        <input placeholder="Filter by name" aria-label="Filter by name" {...f('name')} />
        <input placeholder="Filter by email" aria-label="Filter by email" {...f('email')} />
        <input placeholder="Filter by address" aria-label="Filter by address" {...f('address')} />
        {active && <button className="btn ghost" onClick={() => setFilters({ name: '', email: '', address: '' })}>Clear</button>}
      </div>
      <div className="card table-card">
        {loading && !data ? <Spinner /> : error ? <p className="form-error">{error}</p> : !data.length ? (
          <Empty title="No stores found" text="Adjust the filters or add the first store." />
        ) : (
          <div className="table-scroll">
            <table>
              <thead><tr>
                <SortTh label="Name" field="name" sort={sort} onSort={onSort} />
                <SortTh label="Email" field="email" sort={sort} onSort={onSort} />
                <SortTh label="Address" field="address" sort={sort} onSort={onSort} />
                <SortTh label="Owner" field="owner" sort={sort} onSort={onSort} />
                <SortTh label="Rating" field="rating" sort={sort} onSort={onSort} />
              </tr></thead>
              <tbody>
                {data.map((s) => (
                  <tr key={s.id}>
                    <td className="strong">{s.name}</td><td>{s.email}</td><td className="addr">{s.address}</td>
                    <td>{s.owner_name || <span className="muted">Unassigned</span>}</td>
                    <td><Stars value={s.rating} showNumber /><small className="muted"> ({s.rating_count})</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {adding && <Modal title="Add store" onClose={() => setAdding(false)}><StoreForm onCancel={() => setAdding(false)} onDone={() => { toast.success('Store added'); setAdding(false); reload(); }} /></Modal>}
    </>
  );
}
