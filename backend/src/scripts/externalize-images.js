// Usage: node src/scripts/externalize-images.js [--apply] [--min-kb=20]
// Finds base64 images (data:image/...;base64,...) embedded in asset HTML (data.html), stores each one once in the
// configured storage (S3 bucket or backend/uploads) and rewrites the HTML to use /api/media/<name> instead.
// Identical images are de-duplicated by content hash. Without --apply it only reports what it would do.
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { pool, query } from '../db.js';
import { storage } from '../storage.js';
import { MEDIA_NAME } from '../routes/uploads.js';

const apply = process.argv.includes('--apply');
const minKb = Number((process.argv.find((a) => a.startsWith('--min-kb=')) || '--min-kb=20').split('=')[1]);
const EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };
const RE = /data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)/g;
const mb = (n) => (n / 1048576).toFixed(2) + ' MB';

const { rows } = await query(`select id, title, data from assets where data ? 'html' and length(data->>'html') > $1`, [minKb * 1024]);
console.log(`${apply ? 'APPLY' : 'DRY RUN'}: ${rows.length} asset(s) with HTML over ${minKb} KB\n`);

const stored = new Map(); // sha -> url (shared across assets)
let before = 0;
let after = 0;
for (const row of rows) {
  const html = row.data.html;
  let count = 0;
  const jobs = [];
  const next = html.replace(RE, (whole, mime, b64) => {
    if (b64.length < minKb * 1024) return whole;
    const buf = Buffer.from(b64, 'base64');
    const sha = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 32);
    const name = `${sha}.${EXT[mime]}`;
    if (!MEDIA_NAME.test(name)) return whole;
    const url = `/api/media/${name}`;
    if (!stored.has(sha)) {
      stored.set(sha, url);
      jobs.push({ name, buf, mime });
    }
    count++;
    return url;
  });
  before += html.length;
  after += next.length;
  console.log(`${row.id} | ${row.title}: ${mb(html.length)} -> ${mb(next.length)} (${count} image(s) moved)`);
  if (!apply || count === 0) continue;
  for (const j of jobs) await storage.put(`uploads/${j.name}`, Readable.from(j.buf), j.mime);
  await query('update assets set data = jsonb_set(data, \'{html}\', to_jsonb($2::text)) where id = $1', [row.id, next]);
}
console.log(`\nTotal HTML: ${mb(before)} -> ${mb(after)}; ${stored.size} unique image file(s) ${apply ? 'stored' : 'would be stored'}.`);
await pool.end();
