import SearchBar from './components/SearchBar';

export default function HomePage() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Search Suggestions</h1>
        <p>Start typing to see suggestions appear</p>
      </header>

      <main>
        <SearchBar />

        <div className="demo-instructions">
          <h3>Try these out:</h3>
          <ul>
            <li>Just type anything to see suggestions</li>
            <li>Type "empty" to see what happens with no results</li>
            <li>Type "error" to see how errors are handled</li>
            <li>Type really fast to see how it cancels old requests</li>
          </ul>
        </div>
      </main>
    </div>
  );
}

