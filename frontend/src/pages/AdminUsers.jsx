import { useState } from 'react';
import { api } from '../api';
import { Empty, Modal, PageHead, SortTh, Spinner, Stars, useDebounce, useFetch, useSort, useToast } from '../components/ui.jsx';
import UserForm from '../components/UserForm.jsx';
import { roleLabel } from '../auth.jsx';

function UserDetail({ id, onClose }) {
  const { data, loading, error } = useFetch(`/admin/users/${id}`);
  return (
    <Modal title="User details" onClose={onClose}>
      {loading ? <Spinner /> : error ? <p className="form-error">{error}</p> : (
        <dl className="details">
          <dt>Name</dt><dd>{data.name}</dd>
          <dt>Email</dt><dd>{data.email}</dd>
          <dt>Address</dt><dd>{data.address}</dd>
          <dt>Role</dt><dd><span className={`pill ${data.role}`}>{roleLabel[data.role]}</span></dd>
          {data.role === 'owner' && (<><dt>Store</dt><dd>{data.store_name || 'No store assigned yet'}</dd><dt>Rating</dt><dd><Stars value={data.rating} showNumber /></dd></>)}
        </dl>
      )}
    </Modal>
  );
}

export default function AdminUsers() {
  const toast = useToast();
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, onSort] = useSort('name');
  const [adding, setAdding] = useState(false);
  const [viewing, setViewing] = useState(null);
  const debounced = useDebounce(filters);
  const { data, loading, error, reload } = useFetch('/admin/users', { ...debounced, ...sort });
  const f = (k) => ({ value: filters[k], onChange: (e) => setFilters({ ...filters, [k]: e.target.value }) });
  const active = Object.values(filters).some(Boolean);

  const create = async (v) => {
    await api('/admin/users', { method: 'POST', body: v });
    toast.success('User added'); setAdding(false); reload();
  };

  return (
    <>
      <PageHead title="Users" sub="Everyone on the platform, with filters on every column.">
        <button className="btn primary" onClick={() => setAdding(true)}>Add user</button>
      </PageHead>
      <div className="filters">
        <input placeholder="Filter by name" aria-label="Filter by name" {...f('name')} />
        <input placeholder="Filter by email" aria-label="Filter by email" {...f('email')} />
        <input placeholder="Filter by address" aria-label="Filter by address" {...f('address')} />
        <select aria-label="Filter by role" {...f('role')}>
          <option value="">All roles</option><option value="admin">System Administrator</option>
          <option value="user">Normal User</option><option value="owner">Store Owner</option>
        </select>
        {active && <button className="btn ghost" onClick={() => setFilters({ name: '', email: '', address: '', role: '' })}>Clear</button>}
      </div>
      <div className="card table-card">
        {loading && !data ? <Spinner /> : error ? <p className="form-error">{error}</p> : !data.length ? (
          <Empty title="No users match" text="Try removing a filter or add a new user." />
        ) : (
          <div className="table-scroll">
            <table>
              <thead><tr>
                <SortTh label="Name" field="name" sort={sort} onSort={onSort} />
                <SortTh label="Email" field="email" sort={sort} onSort={onSort} />
                <SortTh label="Address" field="address" sort={sort} onSort={onSort} />
                <SortTh label="Role" field="role" sort={sort} onSort={onSort} />
                <SortTh label="Rating" field="rating" sort={sort} onSort={onSort} />
              </tr></thead>
              <tbody>
                {data.map((u) => (
                  <tr key={u.id} className="clickable" tabIndex={0} onClick={() => setViewing(u.id)} onKeyDown={(e) => e.key === 'Enter' && setViewing(u.id)}>
                    <td className="strong">{u.name}</td><td>{u.email}</td><td className="addr">{u.address}</td>
                    <td><span className={`pill ${u.role}`}>{roleLabel[u.role]}</span></td>
                    <td>{u.role === 'owner' ? <Stars value={u.rating} showNumber /> : <span className="muted">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {adding && <Modal title="Add user" onClose={() => setAdding(false)}><UserForm withRole submitLabel="Add user" onSubmit={create} onCancel={() => setAdding(false)} /></Modal>}
      {viewing && <UserDetail id={viewing} onClose={() => setViewing(null)} />}
    </>
  );
}
