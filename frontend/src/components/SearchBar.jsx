import { useState, useRef, useEffect } from 'react'
import { Search, X, MapPin, Loader2 } from 'lucide-react'

export default function SearchBar({ onSearch, onInputChange, suggestions, onClear, loading }) {
  const [value, setValue] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleChange = (e) => {
    const val = e.target.value
    setValue(val)
    onInputChange(val)
    setShowSuggestions(true)
  }

  const handleSelect = (city) => {
    const cityName = `${city.name}, ${city.country}`
    setValue(cityName)
    setShowSuggestions(false)
    onClear()
    onSearch(city.name)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (value.trim()) {
      setShowSuggestions(false)
      onSearch(value.trim())
    }
  }

  const handleClear = () => {
    setValue('')
    onClear()
    setShowSuggestions(false)
    inputRef.current?.focus()
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex items-center glass-strong rounded-2xl px-5 py-4 glow transition-all duration-300 focus-within:border-sky-400/30">
          {loading ? (
            <Loader2 size={20} className="text-sky-400 mr-3 animate-spin flex-shrink-0" />
          ) : (
            <Search size={20} className="text-sky-400 mr-3 flex-shrink-0" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={handleChange}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder="Search city, e.g. Mumbai, Tokyo, London..."
            className="flex-1 bg-transparent outline-none text-white placeholder-slate-500 font-body text-base"
          />
          {value && (
            <button type="button" onClick={handleClear} className="text-slate-500 hover:text-white transition-colors ml-2">
              <X size={18} />
            </button>
          )}
          <button
            type="submit"
            className="ml-4 bg-sky-500 hover:bg-sky-400 text-white px-5 py-2 rounded-xl font-display font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-sky-500/25 flex-shrink-0"
          >
            Search
          </button>
        </div>
      </form>

      {/* Autocomplete Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full mt-2 w-full glass-strong rounded-2xl overflow-hidden z-50 shadow-2xl">
          {suggestions.map((city, idx) => (
            <button
              key={city.id || idx}
              onClick={() => handleSelect(city)}
              className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-white/10 transition-colors text-left group"
            >
              <MapPin size={16} className="text-sky-400 flex-shrink-0" />
              <div>
                <span className="text-white font-medium group-hover:text-sky-300 transition-colors">
                  {city.name}
                </span>
                <span className="text-slate-400 text-sm ml-2">
                  {city.region && `${city.region}, `}{city.country}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
