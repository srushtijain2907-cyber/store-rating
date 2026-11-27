const router = require('express').Router();
const db = require('../config/db');
const { authenticate, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/error');
const { buildOrder, num } = require('../utils/query');

router.use(authenticate, requireRole('owner'));

const SORT = { name: 'u.name', email: 'u.email', rating: 'r.rating', date: 'r.updated_at' };

router.get('/dashboard', asyncHandler(async (req, res) => {
  const store = await db.query('SELECT id, name, email, address FROM stores WHERE owner_id = $1 ORDER BY id LIMIT 1', [req.user.id]);
  if (!store.rows[0]) return res.json({ store: null, average: null, total: 0, distribution: [], raters: [] });
  const sid = store.rows[0].id;
  const [agg, dist, raters] = await Promise.all([
    db.query('SELECT ROUND(AVG(rating)::numeric,1) AS average, COUNT(*)::int AS total FROM ratings WHERE store_id = $1', [sid]),
    db.query(`SELECT g AS rating, COUNT(r.id)::int AS count FROM generate_series(1,5) g
              LEFT JOIN ratings r ON r.rating = g AND r.store_id = $1 GROUP BY g ORDER BY g`, [sid]),
    db.query(`SELECT u.id, u.name, u.email, r.rating, r.updated_at AS date
              FROM ratings r JOIN users u ON u.id = r.user_id WHERE r.store_id = $1
              ORDER BY ${buildOrder(req.query, SORT, 'date')}, u.id`, [sid]),
  ]);
  res.json({ store: store.rows[0], average: num(agg.rows[0].average), total: agg.rows[0].total, distribution: dist.rows, raters: raters.rows });
}));

module.exports = router;
