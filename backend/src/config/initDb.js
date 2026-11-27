// Creates tables and (only when empty) inserts demo data.   Run: npm run db:init
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { pool, query } = require('./db');

async function main() {
  const schema = fs.readFileSync(path.join(__dirname, '../../../database/schema.sql'), 'utf8');
  await query(schema);
  console.log('✔ Schema ready');

  const { rows } = await query('SELECT COUNT(*)::int AS c FROM users');
  if (rows[0].c > 0) {
    console.log('ℹ Data already present, skipping seed');
    return pool.end();
  }

  const hash = await bcrypt.hash('Password@123', 10);
  const adminHash = await bcrypt.hash('Admin@1234', 10);

  const users = [
    ['Platform System Administrator', 'admin@roxiler.com', adminHash, '1 Admin Plaza, Baner Road, Pune 411045', 'admin'],
    ['Priya Sharma Store Owner Account', 'owner@roxiler.com', hash, '12 Koregaon Park, Pune 411001', 'owner'],
    ['Rahul Verma Store Owner Account', 'owner2@roxiler.com', hash, '44 MG Road, Bengaluru 560001', 'owner'],
    ['Anjali Gupta Regular Customer', 'user@roxiler.com', hash, '7 Aundh Road, Pune 411007', 'user'],
    ['Vikram Singh Regular Customer', 'vikram@example.com', hash, '19 Salt Lake, Kolkata 700091', 'user'],
    ['Meera Iyer Regular Customer One', 'meera@example.com', hash, '3 Adyar Main Road, Chennai 600020', 'user'],
    ['Karan Malhotra Regular Customer', 'karan@example.com', hash, '88 Bandra West, Mumbai 400050', 'user'],
  ];
  const ids = [];
  for (const u of users) {
    const r = await query(
      'INSERT INTO users (name,email,password_hash,address,role) VALUES ($1,$2,$3,$4,$5) RETURNING id', u);
    ids.push(r.rows[0].id);
  }
  const [, owner1, owner2, u1, u2, u3, u4] = ids;

  const stores = [
    ['Brewhouse Coffee Roasters Pune', 'hello@brewhouse.example', '12 Koregaon Park, Pune 411001', owner1],
    ['Urban Threads Fashion Studio', 'contact@urbanthreads.example', '44 MG Road, Bengaluru 560001', owner2],
    ['Green Basket Organic Grocers', 'care@greenbasket.example', '21 FC Road, Pune 411004', null],
    ['Pixel Palace Gaming Arcade', 'play@pixelpalace.example', '5 Linking Road, Mumbai 400052', null],
    ['Book Nook Independent Library', 'read@booknook.example', '9 College Street, Kolkata 700073', null],
  ];
  const sids = [];
  for (const s of stores) {
    const r = await query('INSERT INTO stores (name,email,address,owner_id) VALUES ($1,$2,$3,$4) RETURNING id', s);
    sids.push(r.rows[0].id);
  }
  const ratings = [
    [u1, 0, 5], [u2, 0, 4], [u3, 0, 5], [u4, 0, 4],
    [u1, 1, 3], [u2, 1, 4], [u3, 1, 2],
    [u1, 2, 5], [u4, 2, 4], [u2, 3, 3], [u3, 4, 5],
  ];
  for (const [u, s, r] of ratings) {
    await query('INSERT INTO ratings (user_id,store_id,rating) VALUES ($1,$2,$3)', [u, sids[s], r]);
  }
  console.log('✔ Demo data inserted');
  console.log('   admin@roxiler.com / Admin@1234');
  console.log('   owner@roxiler.com, user@roxiler.com / Password@123');
  await pool.end();
}

main().catch((e) => { console.error('✖ DB init failed:', e.message); process.exit(1); });
