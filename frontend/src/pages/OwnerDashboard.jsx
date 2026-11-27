import { Bars, Empty, PageHead, SortTh, Spinner, Stars, useFetch, useSort } from '../components/ui.jsx';

export default function OwnerDashboard() {
  const [sort, onSort] = useSort('date');
  const { data, loading, error } = useFetch('/owner/dashboard', { sortBy: sort.sortBy, order: sort.order });
  if (loading && !data) return <Spinner />;
  if (error) return <p className="form-error">{error}</p>;
  if (!data.store) return (<><PageHead title="My store" /><Empty title="No store assigned yet" text="Ask a system administrator to link your account to a store." /></>);

  return (
    <>
      <PageHead title={data.store.name} sub={data.store.address} />
      <div className="grid-2 owner-top">
        <section className="card score">
          <span>Average rating</span>
          <strong>{data.average == null ? '—' : data.average.toFixed(1)}<small>/ 5</small></strong>
          <Stars value={data.average} size={26} />
          <small className="muted">from {data.total} rating{data.total === 1 ? '' : 's'}</small>
        </section>
        <section className="card"><h3>Rating breakdown</h3><Bars data={data.distribution} /></section>
      </div>
      <section className="card table-card">
        <h3 className="pad">Who rated your store</h3>
        {!data.raters.length ? <Empty title="No ratings yet" text="When customers rate your store, they will show up here." /> : (
          <div className="table-scroll">
            <table>
              <thead><tr>
                <SortTh label="Customer" field="name" sort={sort} onSort={onSort} />
                <SortTh label="Email" field="email" sort={sort} onSort={onSort} />
                <SortTh label="Rating" field="rating" sort={sort} onSort={onSort} />
                <SortTh label="Date" field="date" sort={sort} onSort={onSort} />
              </tr></thead>
              <tbody>
                {data.raters.map((r) => (
                  <tr key={r.id}>
                    <td className="strong">{r.name}</td><td>{r.email}</td>
                    <td><Stars value={r.rating} showNumber /></td>
                    <td>{new Date(r.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
