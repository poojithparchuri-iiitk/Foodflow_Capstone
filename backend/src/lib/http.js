// Response helpers and login checks
const jwt = require('jsonwebtoken');
const { readStore } = require('./store');

const JWT_SECRET = process.env.JWT_SECRET || 'foodflow-local-development-secret-change-before-deployment';

const ok = (res, data, message = 'Success', status = 200) => res.status(status).json({ success: true, message, data });
const fail = (res, status, message) => res.status(status).json({ success: false, error: { message } });

// Use as auth('CUSTOMER'). Puts the logged-in user in req.user
const auth = (...roles) => (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  let payload;
  try { payload = jwt.verify(token, JWT_SECRET); }
  catch { return fail(res, 401, 'Please log in again.'); }
  const user = readStore().users.find(u => u.user_id === payload.userId);
  if (!user) return fail(res, 401, 'Please log in again.');
  if (roles.length && !roles.includes(user.role)) return fail(res, 403, 'You do not have permission for this action.');
  // New partners can only check their status until the admin approves them
  if (roles.length && user.approval_status && user.approval_status !== 'APPROVED') return fail(res, 403, 'Your account is waiting for admin approval.');
  req.user = user;
  next();
};

const makeToken = u => jwt.sign({ userId: u.user_id, role: u.role }, JWT_SECRET, { expiresIn: '2d' });

module.exports = { ok, fail, auth, makeToken };
