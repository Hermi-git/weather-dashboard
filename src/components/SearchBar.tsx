import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';

interface SearchBarProps {
  /** Called with the trimmed city name. Returns an error message to show, or null on success. */
  onSearch: (city: string) => string | null;
}

function SearchBar({ onSearch }: SearchBarProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  // A form submit handles both the Enter key and the Search button
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const city = value.trim();
    if (!city) {
      setError('Please enter a city name.');
      return;
    }

    const searchError = onSearch(city);
    setError(searchError);
    if (!searchError) setValue('');
  };

  return (
    <form onSubmit={handleSubmit} className="w-full" role="search">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (error) setError(null);
            }}
            placeholder="Search for a city, e.g. Addis Ababa"
            aria-label="City name"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'search-error' : undefined}
            className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-gray-900 placeholder:text-gray-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-sky-600 px-5 py-2.5 font-medium text-white hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-300"
        >
          Search
        </button>
      </div>
      {error && (
        <p id="search-error" role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}

export default SearchBar;
