// components/SearchBar.jsx
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiSearch,
  FiX,
  FiBookOpen,
  FiLayers,
  FiFileText,
  FiCheckCircle,
} from 'react-icons/fi';

import { searchService } from '../services/search.service';
import { useDebounce } from '../hooks/useDebounce';

const MIN_QUERY_LENGTH = 2;

export default function SearchBar() {
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const debouncedQuery = useDebounce(query, 300);

  // Run the search whenever the debounced query changes.
  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) {
      setResults(null);
      setLoading(false);
      return;
    }

    let isCancelled = false;
    setLoading(true);

    searchService
      .search(trimmed)
      .then((data) => {
        if (!isCancelled) setResults(data);
      })
      .catch(() => {
        if (!isCancelled) setResults(null);
      })
      .finally(() => {
        if (!isCancelled) setLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [debouncedQuery]);

  // Close the dropdown on outside click.
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClear = () => {
    setQuery('');
    setResults(null);
    setIsOpen(false);
  };

  const goTo = (path) => {
    navigate(path);
    handleClear();
  };

  const showDropdown = isOpen && query.trim().length >= MIN_QUERY_LENGTH;
  const totalCount = results
    ? results.subjects.length + results.chapters.length + results.topics.length
    : 0;

  return (
    <div ref={containerRef} className="relative w-full max-w-xs">
      <div className="relative">
        <FiSearch
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          size={16}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(e) => e.key === 'Escape' && setIsOpen(false)}
          placeholder="Search subjects, chapters, topics..."
          className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-slate-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 outline-none transition"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            aria-label="Clear search"
          >
            <FiX size={15} />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl card-shadow border border-slate-100 max-h-96 overflow-y-auto scrollbar-thin z-20">
          {loading && (
            <div className="px-4 py-6 text-center text-sm text-slate-400">Searching...</div>
          )}

          {!loading && results && totalCount === 0 && (
            <div className="px-4 py-6 text-center text-sm text-slate-400">
              No results for "{query}"
            </div>
          )}

          {!loading && results && totalCount > 0 && (
            <div className="py-2">
              {results.subjects.length > 0 && (
                <div className="mb-1">
                  <p className="px-4 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wide">
                    Subjects
                  </p>
                  {results.subjects.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => goTo(`/subjects/${s.id}`)}
                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-left transition"
                    >
                      <FiBookOpen className="text-brand-600 shrink-0" size={16} />
                      <span className="text-sm text-slate-700 truncate">{s.name}</span>
                      <span className="ml-auto text-xs text-slate-400 shrink-0">
                        {s.progress}%
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.chapters.length > 0 && (
                <div className="mb-1">
                  <p className="px-4 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wide">
                    Chapters
                  </p>
                  {results.chapters.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => goTo(`/subjects/${c.subjectId}/chapters/${c.id}`)}
                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-left transition"
                    >
                      <FiLayers className="text-brand-600 shrink-0" size={16} />
                      <span className="min-w-0">
                        <span className="block text-sm text-slate-700 truncate">{c.name}</span>
                        <span className="block text-xs text-slate-400 truncate">
                          {c.subjectName}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.topics.length > 0 && (
                <div>
                  <p className="px-4 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wide">
                    Topics
                  </p>
                  {results.topics.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => goTo(`/topics/${t.id}`)}
                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-left transition"
                    >
                      <FiFileText className="text-brand-600 shrink-0" size={16} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-slate-700 truncate">{t.name}</span>
                        <span className="block text-xs text-slate-400 truncate">
                          {t.subjectName} · {t.chapterName}
                        </span>
                      </span>
                      {t.completed && (
                        <FiCheckCircle className="text-green-500 shrink-0" size={14} />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
