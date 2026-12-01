import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { query } from './db.js';
import { httpError } from './errors.js';

export const signToken = (user) =>
  jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: '7d' });

export const publicUser = (u) => ({
  id: u.id,
  name: u.full_name,
  email: u.email,
  role: u.role,
  grade: u.grade,
});

/** Verifies a login token AND re-reads the user, so suspending/demoting someone takes effect immediately. */
async function userFromToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw httpError(401, 'Session expired, please sign in again');
  }
  if (payload.cms) throw httpError(401, 'Invalid token'); // CMS-unlock tokens are not login tokens
  const { rows } = await query(
    'select id, email, full_name, role, grade, status from users where id = $1',
    [payload.sub]
  );
  const user = rows[0];
  if (!user || user.status !== 'active') throw httpError(401, 'Account unavailable');
  return user;
}

export async function requireAuth(req, _res, next) {
  try {
    const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
    if (!m) throw httpError(401, 'Not signed in');
    req.user = await userFromToken(m[1]);
    next();
  } catch (err) {
    next(err);
  }
}

// ── Protected media ─────────────────────────────────────────────────────
// <img>, <video> and lesson iframes cannot send an Authorization header, but browsers send cookies on their own.
// So login also sets an HttpOnly cookie holding the same signed token, scoped to /api/media only.
export const MEDIA_COOKIE = 'fm_media';

export function setMediaCookie(req, res, token) {
  res.cookie(MEDIA_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.secure, // true behind Railway's HTTPS proxy (trust proxy is set), false on http://localhost
    path: '/api/media',
    maxAge: 7 * 24 * 3600 * 1000, // same lifetime as the login token
  });
}

export const clearMediaCookie = (res) => res.clearCookie(MEDIA_COOKIE, { path: '/api/media' });

function readCookie(req, name) {
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

/** Any signed-in, active user may fetch media. Accepts the media cookie, or a bearer token (scripts, tests). */
export async function requireMediaAuth(req, _res, next) {
  try {
    const bearer = /^Bearer (.+)$/.exec(req.headers.authorization || '')?.[1];
    const token = readCookie(req, MEDIA_COOKIE) || bearer;
    if (!token) throw httpError(401, 'Sign in to view this file');
    req.user = await userFromToken(token);
    next();
  } catch (err) {
    next(err);
  }
}

export const requireRole = (...roles) => [
  requireAuth,
  (req, _res, next) =>
    roles.includes(req.user.role) ? next() : next(httpError(403, 'You do not have permission to do that')),
];

export function requireCmsUnlock(req, _res, next) {
  const token = req.headers['x-cms-token'] || (typeof req.header === 'function' ? req.header('x-cms-token') : null);
  if (!token) return next(httpError(403, 'CMS is locked. Enter the CMS password.', 'cms_locked'));
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    return next(httpError(403, 'CMS is locked. Enter the CMS password.', 'cms_locked'));
  }
  if (!payload || payload.cms !== true || payload.sub !== req.user?.id) {
    return next(httpError(403, 'CMS is locked. Enter the CMS password.', 'cms_locked'));
  }
  next();
}
