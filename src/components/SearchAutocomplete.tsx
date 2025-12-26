import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useNavigate } from 'react-router-dom';

interface Suggestion {
  type: 'search' | 'category' | 'recent' | 'action';
  text: string;
  icon: string;
  action: string;
  highlight?: boolean;
}

const SearchAutocomplete: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  
  // Fetch categories from Convex
  const categories = useQuery(api.products.getCategories) || [];
  
  // Mock popular searches - in a real app, this could come from analytics
  const popularSearches = [
    'smartphone', 'laptop', 'headphones', 'watch', 'camera', 'speaker'
  ];
  
  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse recent searches', e);
      }
    }
  }, []);
  
  // Save recent searches to localStorage
  const saveRecentSearch = useCallback((term: string) => {
    if (!term.trim()) return;
    
    const updated = [term, ...recentSearches.filter(t => t !== term)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  }, [recentSearches]);
  
  // Debounce search input
  useEffect(() => {
    if (searchTerm.length < 2) {
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
      // In a real implementation, we would fetch suggestions here
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchTerm]);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => Math.min(prev + 1, getSuggestions().length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => Math.max(prev - 1, -1));
          break;
        case 'Enter':
          e.preventDefault();
          if (selectedIndex >= 0) {
            handleSuggestionClick(getSuggestions()[selectedIndex]);
          } else if (searchTerm.trim()) {
            handleSearch(searchTerm);
          }
          break;
        case 'Escape':
          setIsOpen(false);
          setSelectedIndex(-1);
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, searchTerm]);
  
  // Focus search with Ctrl+K or Cmd+K
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);
  
  const handleSearch = (term: string) => {
    if (!term.trim()) return;
    
    saveRecentSearch(term);
    setIsOpen(false);
    setSelectedIndex(-1);
    setSearchTerm('');
    
    // Open search results in a new tab
    const url = `/search?q=${encodeURIComponent(term)}`;
    window.open(`${window.location.origin}${url}`, '_blank');
  };
  
  const handleSuggestionClick = (suggestion: Suggestion) => {
    saveRecentSearch(suggestion.text.split(' - ')[0]); // Save the base term
    
    setIsOpen(false);
    setSelectedIndex(-1);
    setSearchTerm('');
    
    // Track click analytics (mock implementation)
    console.log('Suggestion clicked:', suggestion);
    
    let url = '';

    // Navigate based on suggestion type
    if (suggestion.type === 'category') {
      // For category suggestions, navigate to category page
      const categoryName = suggestion.action.split('/').pop() || '';
      url = `/category/${encodeURIComponent(categoryName)}`;
    } else if (suggestion.type === 'action' && suggestion.action === '/browse/history') {
      // For browse history action
      // This would be implemented based on actual browsing history
      console.log('Resume browsing action');
      return;
    } else {
      // For search suggestions, navigate to search results
      const searchParams = new URLSearchParams(suggestion.action.split('?')[1]);
      const query = searchParams.get('q') || '';
      url = `/search?q=${encodeURIComponent(query)}`;
    }

    if (url) {
      window.open(`${window.location.origin}${url}`, '_blank');
    }
  };
  
  // Generate suggestions based on search term
  const getSuggestions = (): Suggestion[] => {
    if (searchTerm.length < 2) return [];
    
    const suggestions: Suggestion[] = [];
    
    // Add direct search suggestion
    suggestions.push({
      type: 'search',
      text: `${searchTerm} - Search`,
      icon: 'search',
      action: `/search?q=${encodeURIComponent(searchTerm)}`
    });
    
    // Add category suggestions
    const matchingCategories = categories
      .filter(cat => cat.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .slice(0, 3);
      
    matchingCategories.forEach(cat => {
      suggestions.push({
        type: 'category',
        text: `${cat.name} - Category`,
        icon: 'category',
        action: `/category/${encodeURIComponent(cat.name.toLowerCase())}`
      });
    });
    
    // Add recent searches
    const matchingRecents = recentSearches
      .filter(term => term.toLowerCase().includes(searchTerm.toLowerCase()))
      .slice(0, 2);
      
    matchingRecents.forEach(term => {
      suggestions.push({
        type: 'recent',
        text: `${term} - Recent search`,
        icon: 'history',
        action: `/search?q=${encodeURIComponent(term)}`
      });
    });
    
    // Add popular searches
    const matchingPopular = popularSearches
      .filter(term => term.toLowerCase().includes(searchTerm.toLowerCase()))
      .slice(0, 2);
      
    matchingPopular.forEach(term => {
      suggestions.push({
        type: 'search',
        text: `${term} - Popular search`,
        icon: 'search',
        action: `/search?q=${encodeURIComponent(term)}`
      });
    });
    
    // Add quick actions
    if (searchTerm.toLowerCase().includes('browse')) {
      suggestions.push({
        type: 'action',
        text: 'Resume browsing',
        icon: 'resume',
        action: '/browse/history'
      });
    }
    
    // Limit to 8 suggestions
    return suggestions.slice(0, 8);
  };
  
  const suggestions = getSuggestions();
  
  // Highlight matching text in suggestions
  const highlightMatch = (text: string) => {
    if (!searchTerm || searchTerm.length < 2) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const parts = text.split(regex);
    
    return (
      <>
        {parts.map((part, i) => 
          regex.test(part) ? (
            <span key={i} className="font-semibold">{part}</span>
          ) : (
            part
          )
        )}
      </>
    );
  };
  // Icon components
  const SearchIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
  
  const CategoryIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
    </svg>
  );
  
  const HistoryIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
  
  const ResumeIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  );
  
  const getIcon = (iconType: string) => {
    switch (iconType) {
      case 'search': return <SearchIcon />;
      case 'category': return <CategoryIcon />;
      case 'history': return <HistoryIcon />;
      case 'resume': return <ResumeIcon />;
      default: return <SearchIcon />;
    }
  };
  
  return (
    <div className="relative w-full" ref={dropdownRef}>
      <div className="flex bg-white rounded-full shadow-md border border-gray-100 overflow-hidden transition-all duration-300 focus-within:shadow-lg focus-within:border-blue-300">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search for products, brands and more..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(e.target.value.length >= 2);
            setSelectedIndex(-1);
          }}
          onFocus={() => searchTerm.length >= 2 && setIsOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && searchTerm.trim()) {
              handleSearch(searchTerm);
            }
          }}
          className="flex-1 px-6 py-3 text-sm focus:outline-none text-gray-700 placeholder-gray-400"
        />
        <button 
          className="bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 transition-colors flex items-center justify-center font-bold"
          style={{ minWidth: '56px', height: '48px' }}
          onClick={() => handleSearch(searchTerm)}
        >
          <SearchIcon />
        </button>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 z-50 animate-fadeIn overflow-hidden">
          {isLoading ? (
            <div className="px-4 py-3 text-gray-700 flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-300 mr-2"></div>
              Loading suggestions...
            </div>
          ) : suggestions.length > 0 ? (
            <ul className="py-1">
              {suggestions.map((suggestion, index) => (
                <li
                  key={`${suggestion.type}-${suggestion.text}`}
                  className={`px-4 py-2 text-gray-700 text-sm cursor-pointer flex items-center ${
                    selectedIndex === index ? 'bg-gray-100' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleSuggestionClick(suggestion)}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <span className="mr-3 text-gray-500">
                    {getIcon(suggestion.icon)}
                  </span>
                  <span>{highlightMatch(suggestion.text)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-3 text-gray-700 text-sm">
              No suggestions found
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchAutocomplete;