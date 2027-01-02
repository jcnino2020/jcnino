import { MongoClient } from 'mongodb';

const ALLOWED_IDS = new Set([
  'pre-orient', 'pre-fb', 'pre-choose', 'pre-loe', 'pre-app', 'pre-resume',
  'pre-consent', 'pre-med', 'pre-psych', 'pre-folder', 'pre-cdc', 'pre-dc', 'pre-scan',
  'out-loa', 'out-loi', 'out-notarized',
  'dep-enroll', 'dep-orient', 'dep-profile', 'dep-consent', 'dep-info',
  'dep-undertaking', 'dep-val-enroll', 'dep-dtr5', 'dep-plan', 'dep-sticker',
  'dep-dtr-feb', 'dep-dtr-mar', 'dep-dtr-apr', 'dep-dtr-may',
  'comp-journal', 'comp-insights', 'comp-sef', 'comp-pics', 'comp-eval',
  'comp-cert', 'comp-soft', 'comp-hard', 'comp-pass'
]);

const KEY_RE = /^[a-z0-9_-]{2,32}$/;
let connection;

async function progressCollection() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured.');
  }
  if (!connection) {
    const client = new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000
    });
    connection = client.connect()
      .then(() => client.db().collection('ojt_checklist_progress'))
      .catch((err) => {
        connection = null;
        throw err;
      });
  }
  return connection;
}

function normalizeKey(raw) {
  const k = String(raw || 'jc').trim().toLowerCase();
  return KEY_RE.test(k) ? k : null;
}

function sanitizeChecked(input) {
  const out = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return out;
  for (const [id, val] of Object.entries(input)) {
    if (ALLOWED_IDS.has(id) && val === true) {
      out[id] = true;
    }
  }
  return out;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (!process.env.MONGODB_URI) {
    return res.status(503).json({
      error: 'Cloud sync unavailable (MONGODB_URI not configured). Progress stays saved locally.',
      storage: 'local'
    });
  }

  try {
    const col = await progressCollection();

    if (req.method === 'GET') {
      const key = normalizeKey(req.query?.key);
      if (!key) {
        return res.status(400).json({ error: 'Invalid sync key. Use 2–32 letters, numbers, hyphens, or underscores.' });
      }
      const doc = await col.findOne({ _id: key });
      return res.status(200).json({
        key,
        checked: doc ? sanitizeChecked(doc.checked) : {},
        updatedAt: doc?.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
        storage: 'mongodb'
      });
    }

    if (req.method === 'PUT' || req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body);
        } catch {
          return res.status(400).json({ error: 'Invalid JSON body.' });
        }
      }
      const key = normalizeKey(body?.key);
      if (!key) {
        return res.status(400).json({ error: 'Invalid sync key. Use 2–32 letters, numbers, hyphens, or underscores.' });
      }
      const checked = sanitizeChecked(body?.checked);
      const updatedAt = new Date();
      await col.updateOne(
        { _id: key },
        { $set: { checked, updatedAt } },
        { upsert: true }
      );
      return res.status(200).json({
        ok: true,
        key,
        checked,
        updatedAt: updatedAt.toISOString(),
        storage: 'mongodb'
      });
    }

    res.setHeader('Allow', 'GET, PUT, POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error('OJT progress sync error:', err?.message || err);
    return res.status(503).json({
      error: 'Database temporarily unavailable. Progress is saved locally.',
      storage: 'local'
    });
  }
}
