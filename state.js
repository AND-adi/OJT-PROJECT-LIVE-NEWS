const initialState = {
  currentCategory: '',
  searchQuery: '',
  articles: [],
  isLoading: false,
  error: null,
  currentPage: 1,
  totalResults: 0,
};

const STORAGE_KEY = 'liveNewsFeedPreferences';

function loadPreferences() {
  if (typeof localStorage === 'undefined') {
    return {};
  }

  try {
    const savedPreferences = localStorage.getItem(STORAGE_KEY);

    if (!savedPreferences) {
      return {};
    }

    const parsedPreferences = JSON.parse(savedPreferences);

    if (!parsedPreferences || typeof parsedPreferences !== 'object') {
      return {};
    }

    return {
      currentCategory: typeof parsedPreferences.currentCategory === 'string'
        ? parsedPreferences.currentCategory
        : initialState.currentCategory,
      searchQuery: typeof parsedPreferences.searchQuery === 'string'
        ? parsedPreferences.searchQuery
        : initialState.searchQuery,
    };
  } catch {
    return {};
  }
}

function savePreferences({ currentCategory, searchQuery }) {
  if (typeof localStorage === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        currentCategory,
        searchQuery,
      }),
    );
  } catch {
    // Preference persistence should not block the app from working.
  }
}

function clearPreferences() {
  if (typeof localStorage === 'undefined') {
    return;
  }

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Preference persistence should not block the app from working.
  }
}

let state = {
  ...initialState,
  ...loadPreferences(),
};

export function getState() {
  return {
    ...state,
    articles: [...state.articles],
  };
}

export function setState(partial) {
  state = {
    ...state,
    ...partial,
  };

  if (
    Object.prototype.hasOwnProperty.call(partial, 'currentCategory')
    || Object.prototype.hasOwnProperty.call(partial, 'searchQuery')
  ) {
    savePreferences({
      currentCategory: state.currentCategory,
      searchQuery: state.searchQuery,
    });
  }

  return getState();
}

export function resetState() {
  state = {
    ...initialState,
    articles: [],
  };

  clearPreferences();

  return getState();
}
