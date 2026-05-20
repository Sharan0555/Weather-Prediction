import { useState, useCallback, useRef } from 'react'
import { weatherAPI } from '../utils/api'

export const useWeather = () => {
  const [current, setCurrent] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [searchResults, setSearchResults] = useState([])
  const searchTimeout = useRef(null)

  const fetchWeather = useCallback(async (city) => {
    setLoading(true)
    setError(null)
    try {
      const [currentRes, forecastRes] = await Promise.all([
        weatherAPI.getCurrentWeather(city),
        weatherAPI.getForecast(city, 7),
      ])
      setCurrent(currentRes.data)
      setForecast(forecastRes.data)
    } catch (err) {
      const msg = err.response?.data?.detail || 'City not found. Please try again.'
      setError(msg)
      setCurrent(null)
      setForecast(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const searchCities = useCallback((query) => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    if (query.length < 2) {
      setSearchResults([])
      return
    }
    searchTimeout.current = setTimeout(async () => {
      try {
        const res = await weatherAPI.searchCities(query)
        setSearchResults(res.data.slice(0, 5))
      } catch {
        setSearchResults([])
      }
    }, 300)
  }, [])

  const clearSearch = useCallback(() => setSearchResults([]), [])

  return { current, forecast, loading, error, searchResults, fetchWeather, searchCities, clearSearch }
}
