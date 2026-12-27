const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
const GRAPH_VERSION = 'v21.0';

function safeHttpsURL(value) {
  if (typeof value !== 'string') return '';
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!['GET', 'HEAD'].includes(req.method)) {
    return res.status(405).json({ error: 'Method not allowed.', posts: [] });
  }

  const rawLimit = Number.parseInt(String(req.query?.limit ?? '8'), 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 12) : 8;

  const token = (process.env.INSTAGRAM_ACCESS_TOKEN || '').trim();
  const userId = (process.env.INSTAGRAM_USER_ID || '').trim();
  if (!token) {
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    return res.status(200).json({ configured: false, posts: [] });
  }

  // Unified Login / Facebook Login system-user tokens (EAA...) use graph.facebook.com/{ig-user-id}/media.
  // Instagram Login tokens (IGAA...) use graph.instagram.com/me/media.
  const isUnifiedToken = token.startsWith('EAA') || Boolean(userId);
  if (isUnifiedToken && !/^\d{5,32}$/.test(userId)) {
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    return res.status(200).json({
      configured: false,
      error: 'Set INSTAGRAM_USER_ID for Unified Login tokens.',
      posts: [],
    });
  }

  const endpoint = isUnifiedToken
    ? `https://graph.facebook.com/${GRAPH_VERSION}/${userId}/media`
    : `https://graph.instagram.com/${GRAPH_VERSION}/me/media`;

  try {
    const url = new URL(endpoint);
    url.searchParams.set('fields', FIELDS);
    url.searchParams.set('limit', String(limit));
    url.searchParams.set('access_token', token);

    const upstream = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
    });
    const payload = await upstream.json().catch(() => null);

    if (!upstream.ok || !Array.isArray(payload?.data)) {
      console.error('Instagram API error:', upstream.status, payload?.error?.message || 'Unknown error');
      res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=120');
      return res.status(502).json({
        configured: true,
        error: 'Unable to load recent Instagram posts right now.',
        posts: [],
      });
    }

    const posts = payload.data
      .map(item => {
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
      })
      .filter(Boolean);

    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json({ configured: true, posts });
  } catch (error) {
    console.error('Instagram API fetch failed:', error.message);
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=120');
    return res.status(503).json({
      configured: true,
      error: 'Instagram feed temporarily unavailable.',
      posts: [],
    });
  }
}
