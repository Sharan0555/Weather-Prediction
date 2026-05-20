export const getUVLabel = (uv) => {
  if (uv <= 2) return { label: 'Low', color: '#4ade80' }
  if (uv <= 5) return { label: 'Moderate', color: '#facc15' }
  if (uv <= 7) return { label: 'High', color: '#fb923c' }
  if (uv <= 10) return { label: 'Very High', color: '#f87171' }
  return { label: 'Extreme', color: '#c084fc' }
}

export const getAQILabel = (pm2_5) => {
  if (pm2_5 <= 12) return { label: 'Good', color: '#4ade80' }
  if (pm2_5 <= 35) return { label: 'Moderate', color: '#facc15' }
  if (pm2_5 <= 55) return { label: 'Unhealthy for Sensitive', color: '#fb923c' }
  if (pm2_5 <= 150) return { label: 'Unhealthy', color: '#f87171' }
  return { label: 'Hazardous', color: '#c084fc' }
}

export const getWindDirection = (dir) => {
  const directions = {
    N: '↑', NNE: '↑', NE: '↗', ENE: '↗',
    E: '→', ESE: '→', SE: '↘', SSE: '↘',
    S: '↓', SSW: '↓', SW: '↙', WSW: '↙',
    W: '←', WNW: '←', NW: '↖', NNW: '↖',
  }
  return directions[dir] || dir
}

export const formatTime = (timeStr) => {
  const date = new Date(timeStr)
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
}

export const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export const getDayOfWeek = (dateStr, short = false) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', { weekday: short ? 'short' : 'long' })
}
