// Usage: node src/scripts/push-uploads.js [--dry-run]
// Copies everything in backend/uploads/ into the S3 bucket (Railway Bucket) under the key uploads/<filename>,
// which is exactly where the server looks for /api/media/<filename>. Safe to re-run: files already in the bucket
// with the same size are skipped, and nothing is ever deleted locally or remotely.
//
// Point it at the bucket with the same variables the app uses (set them in the shell; shell values win over .env):
//   S3_BUCKET  S3_ENDPOINT  S3_REGION  S3_ACCESS_KEY_ID  S3_SECRET_ACCESS_KEY  [S3_FORCE_PATH_STYLE=true]
import fs from 'node:fs';
import path from 'node:path';
import { HeadObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { config } from '../config.js';

const dryRun = process.argv.includes('--dry-run');
const { bucket, endpoint, region, accessKeyId, secretAccessKey, forcePathStyle } = config.s3;
const TYPES = {
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.pdf': 'application/pdf',
};
const mb = (n) => (n / 1048576).toFixed(1) + ' MB';

const dir = config.uploadsDir;
if (!fs.existsSync(dir)) {
  console.error(`No uploads folder at ${dir}`);
  process.exit(1);
}
const files = fs.readdirSync(dir).filter((f) => fs.statSync(path.join(dir, f)).isFile());
const totalBytes = files.reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0);
console.log(`${files.length} local file(s), ${mb(totalBytes)} in ${dir}`);

if (dryRun) {
  for (const f of files) console.log(`  would upload uploads/${f} (${mb(fs.statSync(path.join(dir, f)).size)})`);
  console.log(bucket ? `\nTarget bucket: ${bucket}` : '\nNo S3_BUCKET set: set the S3_* variables before a real run.');
  process.exit(0);
}
if (!bucket || !accessKeyId || !secretAccessKey) {
  console.error('Set S3_BUCKET, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY (and S3_ENDPOINT / S3_REGION) first.');
  process.exit(1);
}

const client = new S3Client({ region, endpoint, forcePathStyle, credentials: { accessKeyId, secretAccessKey } });

async function remoteSize(key) {
  try {
    const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return head.ContentLength;
  } catch (err) {
    if (err?.$metadata?.httpStatusCode === 404 || err?.name === 'NotFound') return null;
    throw err;
  }
}

let uploaded = 0;
let skipped = 0;
let failed = 0;
for (const [i, f] of files.entries()) {
  const full = path.join(dir, f);
  const size = fs.statSync(full).size;
  const key = `uploads/${f}`;
  const label = `[${i + 1}/${files.length}] ${key} (${mb(size)})`;
  try {
    if ((await remoteSize(key)) === size) {
      console.log(`${label} already there, skipped`);
      skipped++;
      continue;
    }
    const upload = new Upload({
      client,
      params: {
        Bucket: bucket, Key: key, Body: fs.createReadStream(full),
        ContentType: TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream',
      },
      queueSize: 3,
      partSize: 8 * 1024 * 1024,
    });
    await upload.done();
    // Confirm the bucket really holds the full file before counting it as done.
    if ((await remoteSize(key)) !== size) throw new Error('size mismatch after upload');
    console.log(`${label} uploaded`);
    uploaded++;
  } catch (err) {
    console.error(`${label} FAILED: ${err.message}`);
    failed++;
  }
}
console.log(`\nDone: ${uploaded} uploaded, ${skipped} skipped, ${failed} failed.`);
process.exit(failed ? 1 : 0);
