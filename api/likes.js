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
  // Connection string specifies the database (e.g. 'jcnino' or default)
  const db = client.db();
  cachedClient = client;
  cachedDb = db;
  return { client, db };
}

// In-memory store for local development if MONGODB_URI is missing
let localMockLikes = {};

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
function checkRateLimit(req, maxPerMin = 60) {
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
      res.setHeader('Cache-Control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=3600');
      if (!hasMongo) {
        // Return mock data
        return res.status(200).json(localMockLikes);
      }

      const { db } = await connectToDatabase();
      const likesCollection = db.collection('likes');

      const likesList = await likesCollection.find({}).toArray();
      
      // Convert list to simple key-value map: { [itemId]: count }
      const likesMap = {};
      likesList.forEach(doc => {
        likesMap[doc._id] = Math.max(0, doc.count || 0);
      });

      return res.status(200).json(likesMap);
    } 
    
    if (req.method === 'POST') {
      if (!checkRateLimit(req, 60)) {
        return res.status(429).json({ error: 'Too many requests. Please slow down.' });
      }
      const { itemId, decrement } = req.body || {};
      
      if (!isValidItemId(itemId)) {
        return res.status(400).json({ error: 'Valid itemId is required' });
      }

      const change = decrement ? -1 : 1;

      if (!hasMongo) {
        // Handle mock increment/decrement
        if (!localMockLikes[itemId]) {
          localMockLikes[itemId] = 0;
        }
        localMockLikes[itemId] = Math.max(0, localMockLikes[itemId] + change);
        return res.status(200).json({ itemId, count: localMockLikes[itemId], mock: true });
      }

      const { db } = await connectToDatabase();
      const likesCollection = db.collection('likes');

      // Update the like count securely (using upsert)
      await likesCollection.updateOne(
        { _id: itemId },
        { $inc: { count: change } },
        { upsert: true }
      );

      // Ensure count is never negative in the database
      await likesCollection.updateOne(
        { _id: itemId, count: { $lt: 0 } },
        { $set: { count: 0 } }
      );

      // Fetch the updated value to return it
      const updatedDoc = await likesCollection.findOne({ _id: itemId });
      const updatedCount = updatedDoc ? updatedDoc.count : 0;

      return res.status(200).json({ itemId, count: updatedCount });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Likes API Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
