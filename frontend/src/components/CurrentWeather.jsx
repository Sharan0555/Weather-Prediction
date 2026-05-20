import { Wind, Droplets, Eye, Thermometer, Gauge, Zap, MapPin, Clock } from 'lucide-react'
import { getUVLabel, getAQILabel, getWindDirection } from '../utils/weatherHelpers'

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className="glass rounded-2xl p-4 flex items-center gap-4 hover:bg-white/8 transition-all duration-200">
    <div className="p-2.5 rounded-xl" style={{ background: `${color}20` }}>
      <Icon size={18} style={{ color }} />
    </div>
    <div>
      <p className="text-slate-400 text-xs font-body mb-0.5">{label}</p>
      <p className="text-white font-display font-semibold text-sm">{value}</p>
      {sub && <p className="text-slate-500 text-xs">{sub}</p>}
    </div>
  </div>
)

export default function CurrentWeather({ data }) {
  if (!data) return null
  const uv = getUVLabel(data.uv_index)
  const aqi = getAQILabel(data.air_quality?.pm2_5 || 0)

  return (
    <div className="glass-strong rounded-3xl p-6 md:p-8 glow">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-sky-400 text-sm font-body mb-1">
            <MapPin size={14} />
            <span>{data.region && `${data.region}, `}{data.country}</span>
          </div>
          <h1 className="font-display font-bold text-3xl md:text-4xl text-white">{data.city}</h1>
          <div className="flex items-center gap-2 text-slate-400 text-sm mt-1">
            <Clock size={13} />
            <span>{data.localtime}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <img src={data.condition_icon} alt={data.condition} className="w-16 h-16 object-contain animate-float" />
          <div>
            <div className="font-display font-bold text-6xl text-white leading-none">
              {Math.round(data.temp_c)}°
            </div>
            <div className="text-slate-400 text-sm mt-1">Feels like {Math.round(data.feels_like_c)}°C</div>
          </div>
        </div>
      </div>

      {/* Condition */}
      <div className="mb-6">
        <span className="glass px-4 py-1.5 rounded-full text-sm text-sky-300 font-medium">
          {data.condition}
        </span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <StatCard icon={Droplets} label="Humidity" value={`${data.humidity}%`} color="#38bdf8" />
        <StatCard
          icon={Wind}
          label="Wind"
          value={`${data.wind_kph} km/h`}
          sub={`${getWindDirection(data.wind_dir)} ${data.wind_dir}`}
          color="#22d3ee"
        />
        <StatCard icon={Eye} label="Visibility" value={`${data.visibility_km} km`} color="#a78bfa" />
        <StatCard icon={Gauge} label="Pressure" value={`${data.pressure_mb} mb`} color="#34d399" />
        <StatCard icon={Zap} label="UV Index" value={`${data.uv_index} — ${uv.label}`} color={uv.color} />
        <StatCard
          icon={Thermometer}
          label="Air Quality"
          value={aqi.label}
          sub={`PM2.5: ${Math.round(data.air_quality?.pm2_5 || 0)}`}
          color={aqi.color}
        />
      </div>
    </div>
  )
}
