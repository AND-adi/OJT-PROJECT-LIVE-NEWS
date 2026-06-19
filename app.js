import { fetchBySearch, fetchTopHeadlines } from './api.js';
import { getState, setState } from './state.js';
import { clearContainer, hideLoading, renderArticles, renderError, showLoading } from './render.js';

const ARTICLES_CONTAINER_ID = 'articles-container';
const ERROR_CONTAINER_ID = 'error-container';
const CATEGORY_FILTER_ID = 'category-filter';
const SEARCH_FORM_ID = 'search-form';
const SEARCH_INPUT_ID = 'search-input';
const THEME_TOGGLE_ID = 'theme-toggle';
const THEME_STORAGE_KEY = 'newsTheme';

function updateThemeButton() {
  const button = document.getElementById(THEME_TOGGLE_ID);

  if (!button) {
    return;
  }

  const isDark = document.documentElement.dataset.theme === 'dark';
  const icon = button.querySelector('.theme-toggle__icon');
  const label = button.querySelector('.theme-toggle__label');

  if (icon) {
    icon.textContent = isDark ? '☀' : '☾';
  }

  if (label) {
    label.textContent = isDark ? 'Light' : 'Dark';
  }

  button.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} theme`);
  button.setAttribute('aria-pressed', String(isDark));
}

function toggleTheme() {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';

  document.documentElement.dataset.theme = nextTheme;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch {
    // The theme still works for this visit when storage is unavailable.
  }

  updateThemeButton();
}

function getNewsForCurrentState() {
  const { currentCategory, currentPage, searchQuery } = getState();
  const trimmedQuery = searchQuery.trim();

  if (trimmedQuery) {
    return fetchBySearch(trimmedQuery, currentPage);
  }

  return fetchTopHeadlines(currentCategory || undefined, currentPage);
}

function updateCategoryButtons() {
  const { currentCategory, searchQuery } = getState();
  const categoryFilter = document.getElementById(CATEGORY_FILTER_ID);

  if (!categoryFilter) {
    return;
  }

  categoryFilter.querySelectorAll('button[data-category]').forEach((button) => {
    const isActive = !searchQuery && button.dataset.category === currentCategory;

    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

function restoreSearchInput() {
  const searchInput = document.getElementById(SEARCH_INPUT_ID);

  if (searchInput) {
    searchInput.value = getState().searchQuery;
  }
}

async function loadNews() {
  try {
    setState({ isLoading: true, error: null });
    clearContainer(ERROR_CONTAINER_ID);
    showLoading(ARTICLES_CONTAINER_ID);

    const data = await getNewsForCurrentState();

    setState({
      articles: data.articles || [],
      totalResults: data.totalResults || 0,
    });
    renderArticles(getState().articles, ARTICLES_CONTAINER_ID);
  } catch (error) {
    setState({ error: error.message });
    renderError(error.message, ERROR_CONTAINER_ID);
  } finally {
    setState({ isLoading: false });
    hideLoading(ARTICLES_CONTAINER_ID);
  }
}

function setupEventListeners() {
  const categoryFilter = document.getElementById(CATEGORY_FILTER_ID);
  const searchForm = document.getElementById(SEARCH_FORM_ID);
  const searchInput = document.getElementById(SEARCH_INPUT_ID);
  const themeToggle = document.getElementById(THEME_TOGGLE_ID);

  themeToggle?.addEventListener('click', toggleTheme);

  categoryFilter?.addEventListener('click', (event) => {
    const button = event.target instanceof Element
      ? event.target.closest('button[data-category]')
      : null;

    if (!button) {
      return;
    }

    setState({
      currentCategory: button.dataset.category,
      searchQuery: '',
      currentPage: 1,
    });

    if (searchInput) {
      searchInput.value = '';
    }

    updateCategoryButtons();
    loadNews();
  });

  searchForm?.addEventListener('submit', (event) => {
    event.preventDefault();

    setState({
      currentCategory: '',
      searchQuery: searchInput?.value.trim() || '',
      currentPage: 1,
    });

    updateCategoryButtons();
    loadNews();
  });
}

function initializeApp() {
  updateThemeButton();
  restoreSearchInput();
  updateCategoryButtons();
  setupEventListeners();
  loadNews();
}

initializeApp();
