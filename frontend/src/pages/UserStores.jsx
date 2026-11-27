import { useState } from 'react';
import { api } from '../api';
import { Empty, Modal, PageHead, SortTh, Spinner, StarInput, Stars, useDebounce, useFetch, useSort, useToast } from '../components/ui.jsx';

function RateDialog({ store, onClose, onSaved }) {
  const toast = useToast();
  const [value, setValue] = useState(store.my_rating || 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const modifying = store.my_rating != null;

  const save = async () => {
    if (!value) return setError('Choose a rating from 1 to 5');
    setBusy(true); setError('');
    try {
      await api(`/stores/${store.id}/rating`, { method: 'PUT', body: { rating: value } });
      toast.success(modifying ? 'Rating updated' : 'Rating submitted');
      onSaved();
    } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <Modal title={modifying ? 'Change your rating' : 'Rate this store'} onClose={onClose}>
      <p className="rate-store"><strong>{store.name}</strong><small>{store.address}</small></p>
      <StarInput value={value} onChange={setValue} />
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="btn ghost" onClick={onClose}>Cancel</button>
        <button className="btn primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : modifying ? 'Update rating' : 'Submit rating'}</button>
      </div>
    </Modal>
  );
}

export default function UserStores() {
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, onSort] = useSort('name');
  const [rating, setRating] = useState(null);
  const debounced = useDebounce(filters);
  const { data, loading, error, reload } = useFetch('/stores', { ...debounced, ...sort });
  const f = (k) => ({ value: filters[k], onChange: (e) => setFilters({ ...filters, [k]: e.target.value }) });

  return (
    <>
      <PageHead title="Browse stores" sub="Search by name or address, then add your rating." />
      <div className="filters">
        <input placeholder="Search by store name" aria-label="Search by store name" {...f('name')} />
        <input placeholder="Search by address" aria-label="Search by address" {...f('address')} />
        {(filters.name || filters.address) && <button className="btn ghost" onClick={() => setFilters({ name: '', address: '' })}>Clear</button>}
      </div>
      <div className="card table-card">
        {loading && !data ? <Spinner /> : error ? <p className="form-error">{error}</p> : !data.length ? (
          <Empty title="No stores match your search" text="Check the spelling or search by a different part of the address." />
        ) : (
          <div className="table-scroll">
            <table>
              <thead><tr>
                <SortTh label="Store" field="name" sort={sort} onSort={onSort} />
                <SortTh label="Address" field="address" sort={sort} onSort={onSort} />
                <SortTh label="Overall rating" field="overall" sort={sort} onSort={onSort} />
                <SortTh label="Your rating" field="mine" sort={sort} onSort={onSort} />
                <th><span className="sr-only">Action</span></th>
              </tr></thead>
              <tbody>
                {data.map((s) => (
                  <tr key={s.id}>
                    <td className="strong">{s.name}</td>
                    <td className="addr">{s.address}</td>
                    <td><Stars value={s.overall_rating} showNumber /><small className="muted"> ({s.rating_count})</small></td>
                    <td>{s.my_rating != null ? <Stars value={s.my_rating} /> : <span className="muted">Not rated</span>}</td>
                    <td className="right"><button className={`btn ${s.my_rating != null ? 'ghost' : 'primary'} small`} onClick={() => setRating(s)}>{s.my_rating != null ? 'Modify rating' : 'Rate'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {rating && <RateDialog store={rating} onClose={() => setRating(null)} onSaved={() => { setRating(null); reload(); }} />}
    </>
  );
}
