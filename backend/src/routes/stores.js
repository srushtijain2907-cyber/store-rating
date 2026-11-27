const router = require('express').Router();
const db = require('../config/db');
const validate = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/error');
const { ratingSchema } = require('../utils/validators');
const { buildWhere, buildOrder, num } = require('../utils/query');

router.use(authenticate, requireRole('user'));

const SORT = { name: 's.name', address: 's.address', overall: 'overall_rating', mine: 'my_rating' };
const SELECT = `SELECT s.id, s.name, s.address,
  ROUND(AVG(r.rating)::numeric,1) AS overall_rating, COUNT(r.id)::int AS rating_count,
  MAX(CASE WHEN r.user_id = $1 THEN r.rating END) AS my_rating
  FROM stores s LEFT JOIN ratings r ON r.store_id = s.id`;
const shape = (r) => ({ ...r, overall_rating: num(r.overall_rating), my_rating: num(r.my_rating) });

// List + search by name / address, with overall and the user's own rating
router.get('/', asyncHandler(async (req, res) => {
  const { where, params } = buildWhere(req.query, { name: 's.name', address: 's.address' }, 2);
  const { rows } = await db.query(
    `${SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     GROUP BY s.id ORDER BY ${buildOrder(req.query, SORT, 'name')}, s.id`, [req.user.id, ...params]);
  res.json(rows.map(shape));
}));

// Submit or modify a rating (one per user per store)
router.put('/:id/rating', validate(ratingSchema), asyncHandler(async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(404).json({ message: 'Store not found' });
  const exists = await db.query('SELECT 1 FROM stores WHERE id = $1', [req.params.id]);
  if (!exists.rows[0]) return res.status(404).json({ message: 'Store not found' });
  await db.query(
    `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1,$2,$3)
     ON CONFLICT (user_id, store_id) DO UPDATE SET rating = EXCLUDED.rating, updated_at = NOW()`,
    [req.user.id, req.params.id, req.body.rating]);
  const { rows } = await db.query(`${SELECT} WHERE s.id = $2 GROUP BY s.id`, [req.user.id, req.params.id]);
  res.json(shape(rows[0]));
}));

module.exports = router;
