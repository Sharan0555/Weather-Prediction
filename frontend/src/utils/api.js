import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

export const weatherAPI = {
  getCurrentWeather: (city) =>
    api.get('/weather/current', { params: { city } }),

  getForecast: (city, days = 7) =>
    api.get('/weather/forecast', { params: { city, days } }),

  searchCities: (q) =>
    api.get('/weather/search', { params: { q } }),
}

export default api
