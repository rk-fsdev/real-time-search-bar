import React, { useState, useEffect, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchSuggestions } from '../api/mockApi';
import './SearchBar.css';

const SearchBar = () => {
  // What the user is typing right now
  const [userInput, setUserInput] = useState('');
  // What we actually search for (after waiting a bit)
  const [searchQuery, setSearchQuery] = useState('');
  // Whether to show the dropdown
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const inputElement = useRef(null);
  const debounceTimer = useRef(null);

  // Wait 300ms after user stops typing before searching
  useEffect(() => {
    // Cancel the previous timer if user keeps typing
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Start a new timer
    debounceTimer.current = setTimeout(() => {
      setSearchQuery(userInput);
    }, 300);

    // Clean up timer when component unmounts
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [userInput]);

  // Get search results from the API
  const {
    data: searchResults,
    isLoading: isSearching,
    error: searchError,
    isFetching: isCurrentlyFetching,
    fetchNextPage: loadMoreResults,
    hasNextPage: hasMoreResults,
    isFetchingNextPage: isLoadingMore,
  } = useInfiniteQuery({
    queryKey: ['suggestions', searchQuery],
    queryFn: ({ pageParam = 0 }) =>
      fetchSuggestions({ query: searchQuery, pageParam }),
    enabled: searchQuery.length > 0, // Only search if there's something to search for
    staleTime: 5 * 60 * 1000, // Keep results fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    getNextPageParam: lastPage => lastPage.nextCursor,
  });

  // Combine all results from all pages into one list
  const allSuggestions =
    searchResults?.pages.flatMap(page => page.suggestions) || [];

  // When user types in the input
  const onInputChange = e => {
    const whatUserTyped = e.target.value;
    setUserInput(whatUserTyped);
    setIsDropdownOpen(whatUserTyped.length > 0);
  };

  // When user clicks on the input
  const onInputFocus = () => {
    if (userInput.length > 0) {
      setIsDropdownOpen(true);
    }
  };

  // When user clicks away from the input
  const onInputBlur = () => {
    // Wait a bit before hiding so user can click on suggestions
    setTimeout(() => {
      setIsDropdownOpen(false);
    }, 200);
  };

  // When user clicks on a suggestion
  const onSuggestionClick = suggestion => {
    setUserInput(suggestion);
    setIsDropdownOpen(false);
    inputElement.current?.focus();
  };

  // When user presses a key
  const onKeyPress = e => {
    if (e.key === 'Escape') {
      setIsDropdownOpen(false);
    }
  };

  // When user clicks "Show More"
  const onLoadMoreClick = e => {
    e.preventDefault();
    e.stopPropagation();
    if (hasMoreResults && !isLoadingMore) {
      loadMoreResults();
    }
  };

  return (
    <div className="search-container">
      <div className="search-input-wrapper">
        <input
          ref={inputElement}
          type="text"
          value={userInput}
          onChange={onInputChange}
          onFocus={onInputFocus}
          onBlur={onInputBlur}
          onKeyDown={onKeyPress}
          placeholder="Start typing to see suggestions..."
          className="search-input"
        />
        {isSearching ? <div className="loading-spinner">⏳</div> : null}
      </div>

      {isDropdownOpen && (
        <div className="suggestions-container">
          {isSearching ? (
            <div className="suggestion-item loading">
              <span>Looking for suggestions...</span>
            </div>
          ) : searchError ? (
            <div className="suggestion-item error">
              <span>Oops! {searchError.message}</span>
            </div>
          ) : allSuggestions.length === 0 && searchQuery.length > 0 ? (
            <div className="suggestion-item empty">
              <span>Nothing found for "{searchQuery}"</span>
            </div>
          ) : (
            <>
              {allSuggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="suggestion-item"
                  onClick={() => onSuggestionClick(suggestion)}
                  onMouseDown={e => e.preventDefault()} // Keep input focused
                >
                  <span>{suggestion}</span>
                </div>
              ))}
              {hasMoreResults && (
                <div className="load-more-container">
                  {isLoadingMore ? (
                    <div className="loading-more">
                      <span>Getting more results...</span>
                    </div>
                  ) : (
                    <button
                      className="load-more-button"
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
};

export default SearchBar;
