import photoPlaceHandler from '../lib/photo-place.js';
import instagramHandler from '../lib/instagram.js';
import ojtProgressHandler from '../lib/ojt-progress.js';
import { publicGallery } from '../lib/public-gallery.js';
import { randomUUID } from 'node:crypto';
import { authenticated, prepareResponse } from '../lib/admin-session.js';
import { galleryCollection, validateGallery } from '../lib/gallery-store.js';

export function createGalleryHandler(getCollection = galleryCollection) {
  return async function handler(req, res) {
    if (!prepareResponse(req, res)) return;
    if (req.query?.instagram === '1') return instagramHandler(req, res);
    if (req.query?.ojt === '1') return ojtProgressHandler(req, res);
    if (req.method === 'GET' && req.query?.place === '1') return photoPlaceHandler(req, res);
    const script = req.method === 'GET' && req.query?.format === 'js';
    if (script) res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    if (req.method === 'HEAD') {
      if (!authenticated(req)) {
        res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400');
      }
      return res.status(200).end();
    }
    if (!['GET', 'POST'].includes(req.method)) return res.status(405).json({ error: 'Method not allowed.' });
    if (req.method === 'POST' && !authenticated(req)) return res.status(401).json({ error: 'Sign in again before publishing.' });
    try {
      const collection = await getCollection();
      if (req.method === 'GET') {
        if (!authenticated(req)) {
          res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400');
        } else {
          res.setHeader('Cache-Control', 'private, no-cache, no-store, must-revalidate');
        }
        const saved = await collection.findOne({ _id: 'live' });
        if (script) {
          const data = JSON.stringify(authenticated(req) ? saved?.data || null : publicGallery(saved?.data || null))
            .replaceAll('<', '\\u003c')
            .replaceAll('\u2028', '\\u2028')
            .replaceAll('\u2029', '\\u2029');
          return res.status(200).send(`${saved ? `window.galleryData = ${data};` : ''}\nwindow.galleryRevision = ${JSON.stringify(saved?.revision || null)};\nwindow.galleryLiveAvailable = true;`);
        }
        return res.status(200).json({ data: authenticated(req) ? saved?.data || null : publicGallery(saved?.data || null), revision: saved?.revision || null });
      }
      const { data, revision } = req.body || {};
      if (Array.isArray(data?.framed) && data.framed.length > 400) {
        return res.status(400).json({ error: 'Framed Moments holds up to 400 photos. Remove a photo before adding another.' });
      }
      if (!validateGallery(data) || JSON.stringify(data).length > 3000000 || !(revision === null || typeof revision === 'string')) {
        return res.status(400).json({ error: 'Invalid gallery data or revision. Reload the admin and try again.' });
      }
      const nextRevision = randomUUID();
      let result;
      try {
        result = await collection.updateOne({ _id: 'live', revision }, {
          $set: { data, revision: nextRevision, updatedAt: new Date() }
        }, { upsert: revision === null });
      } catch (error) {
        if (error.code !== 11000) throw error;
      }
      if (!result || (!result.matchedCount && !result.upsertedCount)) {
        return res.status(409).json({ error: 'Another admin tab published changes. Your draft is kept locally. Reload to get the latest gallery before editing again.' });
      }
      return res.status(200).json({ success: true, revision: nextRevision });
    } catch (error) {
      console.error('Gallery storage unavailable:', error.message);
      if (script) return res.status(200).send('window.galleryLiveAvailable = false;');
      return res.status(503).json({ error: 'Gallery database unavailable. Check MONGODB_URI in Vercel; your local draft is preserved.' });
    }
  };
}
export default createGalleryHandler();
