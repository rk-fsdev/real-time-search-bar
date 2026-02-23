'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import styles from './SearchBar.module.css';

async function fetchSuggestions({ query, pageParam = 0 }) {
  const url = new URL('/api/suggestions', window.location.origin);
  url.searchParams.set('q', query);
  url.searchParams.set('cursor', String(pageParam));

  const res = await fetch(url.toString());
  if (!res.ok) {
    let message = 'Unable to fetch suggestions';
    try {
      const body = await res.json();
      if (typeof body?.message === 'string') message = body.message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  return res.json();
}

export default function SearchBar() {
  const [userInput, setUserInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const inputElement = useRef(null);
  const debounceTimer = useRef(null);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(() => {
      setSearchQuery(userInput);
    }, 300);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [userInput]);

  const {
    data: searchResults,
    isLoading: isSearching,
    error: searchError,
    fetchNextPage: loadMoreResults,
    hasNextPage: hasMoreResults,
    isFetchingNextPage: isLoadingMore,
  } = useInfiniteQuery({
    queryKey: ['suggestions', searchQuery],
    queryFn: ({ pageParam = 0 }) =>
      fetchSuggestions({ query: searchQuery, pageParam }),
    enabled: searchQuery.length > 0,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    getNextPageParam: lastPage => lastPage.nextCursor,
  });

  const allSuggestions =
    searchResults?.pages.flatMap(page => page.suggestions) || [];

  const onInputChange = e => {
    const whatUserTyped = e.target.value;
    setUserInput(whatUserTyped);
    setIsDropdownOpen(whatUserTyped.length > 0);
  };

  const onInputFocus = () => {
    if (userInput.length > 0) setIsDropdownOpen(true);
  };

  const onInputBlur = () => {
    setTimeout(() => setIsDropdownOpen(false), 200);
  };

  const onSuggestionClick = suggestion => {
    setUserInput(suggestion);
    setIsDropdownOpen(false);
    inputElement.current?.focus();
  };

  const onKeyPress = e => {
    if (e.key === 'Escape') setIsDropdownOpen(false);
  };

  const onLoadMoreClick = e => {
    e.preventDefault();
    e.stopPropagation();
    if (hasMoreResults && !isLoadingMore) loadMoreResults();
  };

  return (
    <div className={styles.searchContainer}>
      <div className={styles.searchInputWrapper}>
        <input
          ref={inputElement}
          type="text"
          value={userInput}
          onChange={onInputChange}
          onFocus={onInputFocus}
          onBlur={onInputBlur}
          onKeyDown={onKeyPress}
          placeholder="Start typing to see suggestions..."
          className={styles.searchInput}
        />
        {isSearching ? (
          <div className={styles.loadingSpinner} aria-label="Loading">
            ⏳
          </div>
        ) : null}
      </div>

      {isDropdownOpen && (
        <div className={styles.suggestionsContainer}>
          {isSearching ? (
            <div className={`${styles.suggestionItem} ${styles.suggestionItemLoading}`}>
              <span>Looking for suggestions...</span>
            </div>
          ) : searchError ? (
            <div className={`${styles.suggestionItem} ${styles.suggestionItemError}`}>
              <span>Oops! {searchError.message}</span>
            </div>
          ) : allSuggestions.length === 0 && searchQuery.length > 0 ? (
            <div className={`${styles.suggestionItem} ${styles.suggestionItemEmpty}`}>
              <span>Nothing found for "{searchQuery}"</span>
            </div>
          ) : (
            <>
              {allSuggestions.map((suggestion, index) => (
                <div
                  key={`${suggestion}-${index}`}
                  className={styles.suggestionItem}
                  onClick={() => onSuggestionClick(suggestion)}
                  onMouseDown={e => e.preventDefault()}
                >
                  <span>{suggestion}</span>
                </div>
              ))}
              {hasMoreResults && (
                <div className={styles.loadMoreContainer}>
                  {isLoadingMore ? (
                    <div className={styles.loadingMore}>
                      <span>Getting more results...</span>
                    </div>
                  ) : (
                    <button
                      className={styles.loadMoreButton}
                      onClick={onLoadMoreClick}
                      onMouseDown={e => e.preventDefault()}
                    >
                      Show More
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

