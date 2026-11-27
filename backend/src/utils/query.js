// Safe helpers for filtering + sorting (column names are whitelisted, values are parameterised)
const escapeLike = (s) => String(s).replace(/[\\%_]/g, '\\$&');

function buildWhere(query, columnMap, startAt = 1) {
  const where = [];
  const params = [];
  for (const [key, column] of Object.entries(columnMap)) {
    const v = query[key];
    if (v && String(v).trim()) {
      params.push(`%${escapeLike(String(v).trim())}%`);
      where.push(`${column} ILIKE $${startAt + params.length - 1}`);
    }
  }
  return { where, params };
}

function buildOrder(query, sortMap, fallback) {
  const col = sortMap[query.sortBy] || sortMap[fallback];
  const dir = String(query.order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return `${col} ${dir} NULLS LAST`;
}

const num = (v) => (v === null || v === undefined ? null : Number(v));

module.exports = { buildWhere, buildOrder, num };
