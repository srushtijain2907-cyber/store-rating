import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../api';

/* ---------- Stars ---------- */
const STAR = 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z';

export function Stars({ value, size = 16, showNumber = false }) {
  const v = value == null ? 0 : Number(value);
  return (
    <span className="stars" role="img" aria-label={value == null ? 'No ratings yet' : `${v} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" className={i <= Math.round(v) ? 'on' : ''}><path d={STAR} /></svg>
      ))}
      {showNumber && <b className="stars-num">{value == null ? 'No ratings' : v.toFixed(1)}</b>}
    </span>
  );
}

export function StarInput({ value, onChange, size = 38 }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value || 0;
  const labels = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
  return (
    <div className="star-input">
      <div role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button type="button" key={i} role="radio" aria-checked={value === i} aria-label={`${i} star${i > 1 ? 's' : ''}`}
            className={i <= shown ? 'on' : ''} onMouseEnter={() => setHover(i)} onClick={() => onChange(i)}>
            <svg width={size} height={size} viewBox="0 0 24 24"><path d={STAR} /></svg>
          </button>
        ))}
      </div>
      <span className="star-label">{labels[shown] || 'Tap a star'}</span>
    </div>
  );
}

/* ---------- Toasts ---------- */
const ToastCtx = createContext(null);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((type, text) => {
    const id = Math.random();
    setItems((s) => [...s, { id, type, text }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), 3800);
  }, []);
  const api_ = { success: (t) => push('ok', t), error: (t) => push('err', t) };
  return (
    <ToastCtx.Provider value={api_}>
      {children}
      <div className="toasts" aria-live="polite">
        {items.map((t) => <div key={t.id} className={`toast ${t.type}`}>{t.text}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Modal ---------- */
export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    ref.current?.querySelector('input,select,button.star-btn,button')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <header><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close">✕</button></header>
        {children}
      </div>
    </div>
  );
}

/* ---------- Form bits ---------- */
export function Field({ label, error, hint, count, max, children }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span className="field-top"><span>{label}</span>{max != null && <small className={count > max ? 'over' : ''}>{count}/{max}</small>}</span>
      {children}
      {error ? <em className="field-err" role="alert">{error}</em> : hint ? <em className="field-hint">{hint}</em> : null}
    </label>
  );
}

export function PasswordStrength({ value }) {
  const checks = [value.length >= 8 && value.length <= 16, /[A-Z]/.test(value), /[^A-Za-z0-9]/.test(value)];
  const score = checks.filter(Boolean).length;
  if (!value) return null;
  return (
    <div className="strength" aria-hidden="true">
      <div className={`bar s${score}`}><i /><i /><i /></div>
      <small>{['', 'Weak', 'Almost there', 'Strong'][score]}</small>
    </div>
  );
}

/* ---------- Table helpers ---------- */
export function SortTh({ label, field, sort, onSort }) {
  const active = sort.sortBy === field;
  return (
    <th aria-sort={active ? (sort.order === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button className={`sort ${active ? 'active' : ''}`} onClick={() => onSort(field)}>
        {label}<span className="arrow">{active ? (sort.order === 'asc' ? '▲' : '▼') : '↕'}</span>
      </button>
    </th>
  );
}

export function useSort(initial = 'name') {
  const [sort, setSort] = useState({ sortBy: initial, order: 'asc' });
  const onSort = (f) => setSort((s) => ({ sortBy: f, order: s.sortBy === f && s.order === 'asc' ? 'desc' : 'asc' }));
  return [sort, onSort];
}

export function useDebounce(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}

export function useFetch(path, params) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const key = JSON.stringify([path, params]);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let stale = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    api(path, { params })
      .then((data) => !stale && setState({ data, loading: false, error: '' }))
      .catch((e) => !stale && setState({ data: null, loading: false, error: e.message }));
    return () => { stale = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);
  return { ...state, reload: () => setTick((t) => t + 1) };
}

export const Spinner = ({ full }) => <div className={full ? 'spinner-full' : 'spinner-wrap'}><div className="spinner" aria-label="Loading" /></div>;

export const Empty = ({ title, text, children }) => (
  <div className="empty"><h3>{title}</h3><p>{text}</p>{children}</div>
);

export const PageHead = ({ title, sub, children }) => (
  <div className="page-head"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div><div className="head-actions">{children}</div></div>
);

export const Bars = ({ data, total }) => {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="bars">
      {[...data].reverse().map((d) => (
        <div className="bar-row" key={d.rating}>
          <span>{d.rating} ★</span>
          <div className="track"><div className="fill" style={{ width: `${(d.count / max) * 100}%` }} /></div>
          <b>{d.count}</b>
        </div>
      ))}
      {total != null && <small className="muted">{total} rating{total === 1 ? '' : 's'} in total</small>}
    </div>
  );
};
