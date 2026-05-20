import { Droplets } from 'lucide-react'
import { getDayOfWeek } from '../utils/weatherHelpers'

export default function ForecastCards({ forecast }) {
  if (!forecast) return null

  return (
    <div className="glass-strong rounded-3xl p-6">
      <h2 className="font-display font-bold text-lg text-white mb-5">7-Day Forecast</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {forecast.forecast.map((day, idx) => (
          <div
            key={day.date}
            className={`glass rounded-2xl p-4 flex flex-col items-center gap-2 transition-all duration-200 hover:bg-white/10 hover:-translate-y-1 cursor-default
              ${idx === 0 ? 'border border-sky-500/30 shadow-lg shadow-sky-500/10' : ''}`}
          >
            <p className="font-display font-semibold text-xs text-sky-400 uppercase tracking-wide">
              {idx === 0 ? 'Today' : getDayOfWeek(day.date, true)}
            </p>
            <img src={day.condition_icon} alt={day.condition} className="w-10 h-10 object-contain" />
            <div className="text-center">
              <p className="text-white font-bold font-display text-lg leading-none">{Math.round(day.max_temp_c)}°</p>
              <p className="text-slate-500 text-xs mt-0.5">{Math.round(day.min_temp_c)}°</p>
            </div>
            <div className="flex items-center gap-1 text-sky-400 text-xs">
              <Droplets size={11} />
              <span>{day.chance_of_rain}%</span>
            </div>
          </div>
        ))}
      </div>

      {/* Sunrise / Sunset row */}
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {forecast.forecast.slice(0, 4).map((day, idx) => (
          <div key={idx} className="glass rounded-xl px-4 py-3 text-center">
            <p className="text-slate-400 text-xs mb-1 font-body">{idx === 0 ? 'Today' : getDayOfWeek(day.date, true)}</p>
            <p className="text-amber-400 text-xs">🌅 {day.sunrise}</p>
            <p className="text-indigo-400 text-xs">🌇 {day.sunset}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
