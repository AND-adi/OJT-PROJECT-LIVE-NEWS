const NEWS_API_URL = 'https://newsapi.org/v2';
const ALLOWED_ENDPOINTS = new Set(['everything', 'top-headlines']);
const ALLOWED_PARAMS = new Set([
  'category',
  'country',
  'domains',
  'excludeDomains',
  'from',
  'language',
  'page',
  'pageSize',
  'q',
  'searchIn',
  'sortBy',
  'sources',
  'to',
]);

function getSingleValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({
      status: 'error',
      message: 'Method not allowed',
    });
  }

  if (!process.env.NEWS_API_KEY) {
    return res.status(500).json({
      status: 'error',
      message: 'The news service is not configured.',
    });
  }

  const endpoint = getSingleValue(req.query.endpoint) || 'top-headlines';

  if (!ALLOWED_ENDPOINTS.has(endpoint)) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid news endpoint.',
    });
  }

  try {
    const url = new URL(`${NEWS_API_URL}/${endpoint}`);

    Object.entries(req.query).forEach(([key, rawValue]) => {
      const value = getSingleValue(rawValue);

      if (
        key !== 'endpoint'
        && ALLOWED_PARAMS.has(key)
        && value !== undefined
        && value !== ''
      ) {
        url.searchParams.set(key, String(value));
      }
    });

    url.searchParams.set('apiKey', process.env.NEWS_API_KEY);

    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
      },
    });
    const data = await response.json().catch(() => null);

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

    if (!data) {
      return res.status(502).json({
        status: 'error',
        message: 'The news service returned an invalid response.',
      });
    }

    return res.status(response.status).json(data);
  } catch (error) {
    console.error('News proxy error:', error);

    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch news.',
    });
  }
};
