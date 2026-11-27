const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const validate = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/error');
const { adminUserSchema, storeSchema } = require('../utils/validators');
const { buildWhere, buildOrder, num } = require('../utils/query');

router.use(authenticate, requireRole('admin'));

// Dashboard numbers (+ extras: distribution, top stores, recent activity)
router.get('/stats', asyncHandler(async (req, res) => {
  const [totals, dist, top, recent] = await Promise.all([
    db.query(`SELECT (SELECT COUNT(*) FROM users)::int AS users,
                     (SELECT COUNT(*) FROM stores)::int AS stores,
                     (SELECT COUNT(*) FROM ratings)::int AS ratings`),
    db.query(`SELECT g AS rating, COUNT(r.id)::int AS count
              FROM generate_series(1,5) g LEFT JOIN ratings r ON r.rating = g GROUP BY g ORDER BY g`),
    db.query(`SELECT s.id, s.name, ROUND(AVG(r.rating)::numeric,1) AS rating, COUNT(r.id)::int AS count
              FROM stores s JOIN ratings r ON r.store_id = s.id GROUP BY s.id
              ORDER BY AVG(r.rating) DESC, COUNT(r.id) DESC LIMIT 5`),
    db.query(`SELECT r.id, r.rating, r.updated_at, u.name AS user_name, s.name AS store_name
              FROM ratings r JOIN users u ON u.id = r.user_id JOIN stores s ON s.id = r.store_id
              ORDER BY r.updated_at DESC LIMIT 6`),
  ]);
  res.json({
    totals: totals.rows[0],
    distribution: dist.rows,
    topStores: top.rows.map((r) => ({ ...r, rating: num(r.rating) })),
    recent: recent.rows,
  });
}));

const USER_SORT = { name: 'u.name', email: 'u.email', address: 'u.address', role: 'u.role', rating: 'rating' };
const OWNER_RATING = `CASE WHEN u.role = 'owner' THEN
  (SELECT ROUND(AVG(r.rating)::numeric,1) FROM stores s JOIN ratings r ON r.store_id = s.id WHERE s.owner_id = u.id) END`;

router.get('/users', asyncHandler(async (req, res) => {
  const { where, params } = buildWhere(req.query, { name: 'u.name', email: 'u.email', address: 'u.address' });
  if (['admin', 'user', 'owner'].includes(req.query.role)) {
    params.push(req.query.role);
    where.push(`u.role = $${params.length}`);
  }
  const { rows } = await db.query(
    `SELECT u.id, u.name, u.email, u.address, u.role, ${OWNER_RATING} AS rating
     FROM users u ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY ${buildOrder(req.query, USER_SORT, 'name')}, u.id`, params);
  res.json(rows.map((r) => ({ ...r, rating: num(r.rating) })));
}));

router.get('/users/:id', asyncHandler(async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(404).json({ message: 'User not found' });
  const { rows } = await db.query(
    `SELECT u.id, u.name, u.email, u.address, u.role, u.created_at, ${OWNER_RATING} AS rating,
            (SELECT s.name FROM stores s WHERE s.owner_id = u.id ORDER BY s.id LIMIT 1) AS store_name
     FROM users u WHERE u.id = $1`, [req.params.id]);
  if (!rows[0]) return res.status(404).json({ message: 'User not found' });
  res.json({ ...rows[0], rating: num(rows[0].rating) });
}));

router.post('/users', validate(adminUserSchema), asyncHandler(async (req, res) => {
  const { name, email, address, password, role } = req.body;
  const { rows } = await db.query(
    `INSERT INTO users (name,email,password_hash,address,role) VALUES ($1,$2,$3,$4,$5)
     RETURNING id, name, email, address, role`,
    [name, email, await bcrypt.hash(password, 10), address, role]);
  res.status(201).json(rows[0]);
}));

const STORE_SORT = { name: 's.name', email: 's.email', address: 's.address', rating: 'rating', owner: 'owner_name' };

router.get('/stores', asyncHandler(async (req, res) => {
  const { where, params } = buildWhere(req.query, { name: 's.name', email: 's.email', address: 's.address' });
  const { rows } = await db.query(
    `SELECT s.id, s.name, s.email, s.address, u.name AS owner_name,
            ROUND(AVG(r.rating)::numeric,1) AS rating, COUNT(r.id)::int AS rating_count
     FROM stores s LEFT JOIN users u ON u.id = s.owner_id LEFT JOIN ratings r ON r.store_id = s.id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     GROUP BY s.id, u.name
     ORDER BY ${buildOrder(req.query, STORE_SORT, 'name')}, s.id`, params);
  res.json(rows.map((r) => ({ ...r, rating: num(r.rating) })));
}));

router.post('/stores', validate(storeSchema), asyncHandler(async (req, res) => {
  const { name, email, address, ownerId } = req.body;
  if (ownerId) {
    const o = await db.query(`SELECT 1 FROM users WHERE id = $1 AND role = 'owner'`, [ownerId]);
    if (!o.rows[0]) {
      return res.status(400).json({ message: 'Selected owner must be a Store Owner', errors: { ownerId: 'Selected owner must be a Store Owner' } });
    }
  }
  const { rows } = await db.query(
    'INSERT INTO stores (name,email,address,owner_id) VALUES ($1,$2,$3,$4) RETURNING *',
    [name, email, address, ownerId || null]);
  res.status(201).json(rows[0]);
}));

module.exports = router;
