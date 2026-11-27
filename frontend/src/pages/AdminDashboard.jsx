import { Link } from 'react-router-dom';
import { Bars, PageHead, Spinner, Stars, useFetch } from '../components/ui.jsx';

const ago = (d) => new Date(d).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function AdminDashboard() {
  const { data, loading, error } = useFetch('/admin/stats');
  if (loading) return <Spinner />;
  if (error) return <p className="form-error">{error}</p>;
  const { totals, distribution, topStores, recent } = data;
  const stats = [['Total users', totals.users, '/admin/users'], ['Total stores', totals.stores, '/admin/stores'], ['Submitted ratings', totals.ratings]];
  return (
    <>
      <PageHead title="Dashboard" sub="A live snapshot of the platform." />
      <div className="stats">
        {stats.map(([label, n, to]) => (
          <div className="stat" key={label}>
            <span>{label}</span><strong>{n}</strong>
            {to && <Link to={to}>View list</Link>}
          </div>
        ))}
      </div>
      <div className="grid-2">
        <section className="card"><h3>How people rate</h3><Bars data={distribution} total={totals.ratings} /></section>
        <section className="card">
          <h3>Top rated stores</h3>
          <ul className="list">
            {topStores.map((s) => (
              <li key={s.id}><span>{s.name}<small>{s.count} rating{s.count === 1 ? '' : 's'}</small></span><Stars value={s.rating} showNumber /></li>
            ))}
            {!topStores.length && <li className="muted">No ratings yet.</li>}
          </ul>
        </section>
      </div>
      <section className="card">
        <h3>Latest ratings</h3>
        <ul className="list">
          {recent.map((r) => (
            <li key={r.id}><span><b>{r.user_name}</b> rated {r.store_name}<small>{ago(r.updated_at)}</small></span><Stars value={r.rating} /></li>
          ))}
          {!recent.length && <li className="muted">Nothing yet.</li>}
        </ul>
      </section>
    </>
  );
}
