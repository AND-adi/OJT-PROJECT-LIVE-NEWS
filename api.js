const BASE_URL = '/api/news';
const DEFAULT_COUNTRY = 'us';
const DEFAULT_PAGE_SIZE = 20;

export class NewsAPIError extends Error {
  constructor(message, { status, originalError } = {}) {
    super(message);
    this.name = 'NewsAPIError';
    this.status = status;
    this.originalError = originalError;
  }
}

async function requestNews(endpoint, params = {}) {
  const url = new URL(BASE_URL, window.location.origin);

  url.searchParams.set('endpoint', endpoint);

  Object.entries({
    pageSize: DEFAULT_PAGE_SIZE,
    ...params,
  }).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });

  let response;

  try {
    response = await fetch(url);
  } catch (error) {
    throw new NewsAPIError(
      'We could not reach the news service. Please check your connection and try again.',
      { originalError: error },
    );
  }

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || data?.status === 'error') {
    if (response.status === 429) {
      throw new NewsAPIError(
        'Too many news requests were made. Please wait a moment and try again.',
        { status: response.status },
      );
    }

    throw new NewsAPIError(
      data?.message || 'We could not load the latest news right now. Please try again later.',
      { status: response.status },
    );
  }

  return data;
}

export function fetchTopHeadlines(category, page = 1) {
  return requestNews('top-headlines', {
    country: DEFAULT_COUNTRY,
    category,
    page,
  });
}

export function fetchBySearch(query, page = 1) {
  return requestNews('everything', {
    q: query,
    page,
    sortBy: 'publishedAt',
  });
}

export function fetchNews() {
  return fetchTopHeadlines(undefined, 1);
}
