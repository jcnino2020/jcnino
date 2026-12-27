const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
const GRAPH_VERSION = 'v21.0';
const COLLAB_USERNAME = (process.env.INSTAGRAM_COLLAB_USERNAME || 'photos.jcnino').trim().toLowerCase();

function safeHttpsURL(value) {
  if (typeof value !== 'string') return '';
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

function normalizeMediaItem(item) {
  const mediaType = String(item?.media_type || 'IMAGE');
  const rawImage = mediaType === 'VIDEO' ? (item?.thumbnail_url || item?.media_url) : item?.media_url;
  const imageUrl = safeHttpsURL(rawImage);
  const permalink = safeHttpsURL(item?.permalink);
  if (!imageUrl) return null;
  return {
    id: String(item?.id || ''),
    caption: typeof item?.caption === 'string' ? item.caption.trim() : '',
    mediaType,
    imageUrl,
    permalink,
    timestamp: typeof item?.timestamp === 'string' ? item.timestamp : '',
  };
}

async function fetchAccountMedia({ token, userId, limit }) {
  const isUnifiedToken = token.startsWith('EAA') || Boolean(userId);
  if (isUnifiedToken && !/^\d{5,32}$/.test(userId)) {
    throw new Error('Set INSTAGRAM_USER_ID for Unified Login tokens.');
  }
  const endpoint = isUnifiedToken
    ? `https://graph.facebook.com/${GRAPH_VERSION}/${userId}/media`
    : `https://graph.instagram.com/${GRAPH_VERSION}/me/media`;

  const url = new URL(endpoint);
  url.searchParams.set('fields', FIELDS);
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('access_token', token);

  const upstream = await fetch(url.toString(), {
    headers: { Accept: 'application/json' },
  });
  const payload = await upstream.json().catch(() => null);
  if (!upstream.ok || !Array.isArray(payload?.data)) {
    throw new Error(payload?.error?.message || `Instagram API HTTP ${upstream.status}`);
  }
  return payload.data;
}

async function hasAcceptedCollaborator(mediaId, token, targetUsername) {
  if (!mediaId || !token.startsWith('EAA')) return false;
  try {
    const url = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${mediaId}/collaborators`);
    url.searchParams.set('access_token', token);
    const res = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
    if (!res.ok) return false;
    const payload = await res.json().catch(() => null);
    if (!Array.isArray(payload?.data)) return false;
    return payload.data.some(c =>
      String(c?.username || '').trim().toLowerCase() === targetUsername &&
      String(c?.invite_status || '').trim().toLowerCase() === 'accepted'
    );
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!['GET', 'HEAD'].includes(req.method)) {
    return res.status(405).json({ error: 'Method not allowed.', posts: [] });
  }

  const rawLimit = Number.parseInt(String(req.query?.limit ?? '6'), 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 12) : 6;

  const token = (process.env.INSTAGRAM_ACCESS_TOKEN || '').trim();
  const userId = (process.env.INSTAGRAM_USER_ID || '').trim();
  if (!token) {
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    return res.status(200).json({ configured: false, posts: [] });
  }

  const isUnifiedToken = token.startsWith('EAA') || Boolean(userId);
  if (isUnifiedToken && !/^\d{5,32}$/.test(userId)) {
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    return res.status(200).json({
      configured: false,
      error: 'Set INSTAGRAM_USER_ID for Unified Login tokens.',
      posts: [],
    });
  }

  try {
    const primaryItems = await fetchAccountMedia({ token, userId, limit });
    const merged = primaryItems.map(normalizeMediaItem).filter(Boolean);

    // Optional: pull posts authored by a secondary account (e.g. @jcninoo)
    // and include ONLY posts with an accepted collaboration with @photos.jcnino.
    const secondaryUserId = (process.env.INSTAGRAM_SECONDARY_USER_ID || '').trim();
    const secondaryToken = (process.env.INSTAGRAM_SECONDARY_ACCESS_TOKEN || token).trim();
    if (/^\d{5,32}$/.test(secondaryUserId) && secondaryToken) {
      try {
        const secondaryItems = await fetchAccountMedia({
          token: secondaryToken,
          userId: secondaryUserId,
          limit: 18,
        });
        const checks = await Promise.all(
          secondaryItems.map(async item => ({
            item,
            ok: await hasAcceptedCollaborator(item?.id, secondaryToken, COLLAB_USERNAME),
          }))
        );
        for (const { item, ok } of checks) {
          if (!ok) continue;
          const normalized = normalizeMediaItem(item);
          if (normalized) merged.push(normalized);
        }
      } catch (err) {
        console.error('Secondary Instagram collab fetch skipped:', err.message);
      }
    }

    const seen = new Set();
    const posts = merged
      .filter(p => {
        if (!p.id || seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      })
      .sort((a, b) => Date.parse(b.timestamp || 0) - Date.parse(a.timestamp || 0))
      .slice(0, limit);

    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json({ configured: true, posts });
  } catch (error) {
    console.error('Instagram API error:', error.message);
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=120');
    return res.status(502).json({
      configured: true,
      error: 'Unable to load recent Instagram posts right now.',
      posts: [],
    });
  }
}
