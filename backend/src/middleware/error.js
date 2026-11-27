const notFound = (req, res) => res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err.code === '23505') {
    return res.status(409).json({ message: 'That email is already in use', errors: { email: 'That email is already in use' } });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on our side' });
};

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { notFound, errorHandler, asyncHandler };
