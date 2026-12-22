import { MongoClient } from 'mongodb';

let cachedClient = null;
let cachedDb = null;

async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env');
  }

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db();
  cachedClient = client;
  cachedDb = db;
  return { client, db };
}

// In-memory store for local development if MONGODB_URI is missing
let localMockViews = {};

function isAllowedOrigin(origin) {
  if (!origin || origin === 'null' || origin === 'file://') return true;
  const localRegex = /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|[a-zA-Z0-9-]+\.local|[a-zA-Z0-9-]+\.internal)(:\d+)?$/;
  const pagesDevRegex = /^https:\/\/([a-zA-Z0-9-]+\.)*pages\.dev$/;
  const vercelRegex = /^https:\/\/([a-zA-Z0-9-]+\.)*vercel\.app$/;
  const githubPagesRegex = /^https:\/\/([a-zA-Z0-9-]+\.)*github\.io$/;
  const customDomainRegex = /^https?:\/\/([a-zA-Z0-9-]+\.)*(jcnino\.(dev|com|me)|jcninonuevo\.com)$/;
  return localRegex.test(origin) || pagesDevRegex.test(origin) || vercelRegex.test(origin) || githubPagesRegex.test(origin) || customDomainRegex.test(origin);
}

// Lightweight per-IP sliding-window limiter for warm serverless instances
const rateBuckets = new Map();
function checkRateLimit(req, maxPerMin = 120) {
  const ip = (req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now - bucket.start > 60000) {
    if (rateBuckets.size > 5000) rateBuckets.clear();
    rateBuckets.set(ip, { start: now, count: 1 });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= maxPerMin;
}
function isValidItemId(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9._-]{1,128}$/.test(value);
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const origin = req.headers.origin;
  if (origin) {
    if (isAllowedOrigin(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    } else {
      return res.status(403).json({ error: 'Origin not allowed' });
    }
  } else {
    res.setHeader('Access-Control-Allow-Origin', 'https://www.jcnino.dev');
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const hasMongo = !!process.env.MONGODB_URI;

  try {
    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=120, stale-while-revalidate=3600');
      if (!hasMongo) {
        // Return mock data
        return res.status(200).json(localMockViews);
      }

      const { db } = await connectToDatabase();
      const viewsCollection = db.collection('views');
      const viewsList = await viewsCollection.find({}).toArray();
      
      // Convert list to simple key-value map: { [itemId]: count }
      const viewsMap = {};
      viewsList.forEach(doc => {
        viewsMap[doc._id] = doc.count || 0;
      });

      return res.status(200).json(viewsMap);
    } 
    
    if (req.method === 'POST') {
      if (!checkRateLimit(req, 120)) {
        return res.status(429).json({ error: 'Too many requests. Please slow down.' });
      }
      const { itemId } = req.body || {};
      
      if (!isValidItemId(itemId)) {
        return res.status(400).json({ error: 'Valid itemId is required' });
      }

      if (!hasMongo) {
        // Handle mock view increments
        if (!localMockViews[itemId]) {
          localMockViews[itemId] = 0;
        }
        localMockViews[itemId] += 1;
        return res.status(200).json({ itemId, count: localMockViews[itemId], mock: true });
      }

      const { db } = await connectToDatabase();
      const viewsCollection = db.collection('views');

      // Update the views count securely (using upsert)
      await viewsCollection.updateOne(
        { _id: itemId },
        { $inc: { count: 1 } },
        { upsert: true }
      );

      // Fetch the updated value to return it
      const updatedDoc = await viewsCollection.findOne({ _id: itemId });
      const updatedCount = updatedDoc ? updatedDoc.count : 0;

      return res.status(200).json({ itemId, count: updatedCount });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Views API Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
