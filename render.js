const PLACEHOLDER_IMAGE = './assets/placeholder-news.svg';
function getContainer(containerId) {
  const container = document.getElementById(containerId);

  if (!container) {
    throw new Error(`Container with id "${containerId}" was not found.`);
  }

  return container;
}

function appendText(parent, tagName, text, className) {
  const element = document.createElement(tagName);

  if (className) {
    element.className = className;
  }

  element.textContent = text || '';
  parent.appendChild(element);
  return element;
}

function ensureSpinnerStyles() {
  return;
}

function formatPublishedAt(publishedAt) {
  if (!publishedAt) {
    return 'Unknown date';
  }

  const date = new Date(publishedAt);

  if (Number.isNaN(date.getTime())) {
    return publishedAt;
  }

  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function clearContainer(containerId) {
  const container = getContainer(containerId);

  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }
}

export function showLoading(containerId) {
  ensureSpinnerStyles();
  clearContainer(containerId);

  const container = getContainer(containerId);
  const wrapper = document.createElement('div');
  const spinner = document.createElement('div');

  wrapper.className = 'news-loading';
  wrapper.setAttribute('role', 'status');
  wrapper.setAttribute('aria-live', 'polite');

  spinner.className = 'news-spinner';
  spinner.setAttribute('aria-hidden', 'true');

  wrapper.appendChild(spinner);
  appendText(wrapper, 'span', 'Loading news...');
  container.appendChild(wrapper);
}

export function hideLoading(containerId) {
  const container = getContainer(containerId);
  const loading = container.querySelector('.news-loading');

  if (loading) {
    loading.remove();
  }
}

export function renderArticles(articles, containerId) {
  ensureSpinnerStyles();
  clearContainer(containerId);

  const container = getContainer(containerId);
  const fragment = document.createDocumentFragment();

  articles.forEach((article) => {
    const card = document.createElement('article');
    const image = document.createElement('img');
    const content = document.createElement('div');
    const meta = document.createElement('p');
    const link = document.createElement('a');
    const source = article.source?.name || 'Unknown source';
    const publishedAt = formatPublishedAt(article.publishedAt);

    card.className = 'news-card';
    content.className = 'news-card__content';

    image.className = 'news-card__image';
    image.src = article.urlToImage || PLACEHOLDER_IMAGE;
    image.alt = article.title ? `Image for ${article.title}` : 'News article image';
    image.loading = 'lazy';
    image.onerror = () => {
      image.onerror = null;
      image.src = PLACEHOLDER_IMAGE;
    };

    meta.className = 'news-card__meta';
    meta.textContent = `${source} · ${publishedAt}`;

    link.className = 'news-card__link';
    link.href = article.url || '#';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Read story';

    card.appendChild(image);
    content.appendChild(meta);
    appendText(content, 'h2', article.title || 'Untitled article');
    appendText(content, 'p', article.description || 'No description available.');
    content.appendChild(link);
    card.appendChild(content);
    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}

export function renderError(message, containerId) {
  ensureSpinnerStyles();
  clearContainer(containerId);

  const container = getContainer(containerId);
  const wrapper = document.createElement('div');
  const retryButton = document.createElement('button');

  wrapper.className = 'news-error';
  wrapper.setAttribute('role', 'alert');

  appendText(wrapper, 'strong', 'Something went wrong');
  appendText(wrapper, 'p', message || 'Unable to load news right now.');

  retryButton.className = 'news-error__retry';
  retryButton.type = 'button';
  retryButton.textContent = 'Retry';
  retryButton.addEventListener('click', () => {
    window.location.reload();
  });

  wrapper.appendChild(retryButton);
  container.appendChild(wrapper);
}
