import { useEffect } from 'react'
import { AlertCircle, CloudSun, Loader2 } from 'lucide-react'
import CurrentWeather from '../components/CurrentWeather.jsx'
import ForecastCards from '../components/ForecastCards.jsx'
import SearchBar from '../components/SearchBar.jsx'
import { useWeather } from '../hooks/useWeather.js'

const popularCities = ['Mumbai', 'London', 'Tokyo', 'New York']

export default function Home() {
  const {
    current,
    forecast,
    loading,
    error,
    searchResults,
    fetchWeather,
    searchCities,
    clearSearch,
  } = useWeather()

  useEffect(() => {
    fetchWeather('Mumbai')
  }, [fetchWeather])

  return (
    <main className="min-h-screen overflow-hidden bg-sky-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(34,211,238,0.12),transparent_36%)]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-3 text-sky-300">
              <CloudSun size={28} />
              <span className="font-display text-sm font-semibold uppercase tracking-wide">SkyCast</span>
            </div>
            <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
              Live weather forecast
            </h1>
            <p className="mt-3 max-w-xl text-base text-slate-400">
              Search any city to see current conditions, air quality, and the week ahead.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {popularCities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => fetchWeather(city)}
                className="glass rounded-xl px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400/30 hover:text-sky-300"
              >
                {city}
              </button>
            ))}
          </div>
        </header>

        <SearchBar
          onSearch={fetchWeather}
          onInputChange={searchCities}
          suggestions={searchResults}
          onClear={clearSearch}
          loading={loading}
        />

        {error && (
          <div className="glass-strong mx-auto flex w-full max-w-2xl items-center gap-3 rounded-2xl px-5 py-4 text-red-200">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {loading && !current ? (
          <div className="glass-strong mx-auto flex w-full max-w-2xl items-center justify-center gap-3 rounded-3xl px-6 py-16 text-sky-200">
            <Loader2 size={22} className="animate-spin" />
            <span className="font-display font-semibold">Loading weather...</span>
          </div>
        ) : (
          <section className="grid gap-6">
            <CurrentWeather data={current} />
            <ForecastCards forecast={forecast} />
          </section>
        )}
      </div>
    </main>
  )
}
