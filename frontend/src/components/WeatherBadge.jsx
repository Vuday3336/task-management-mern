import { CloudSun } from "lucide-react";

export default function WeatherBadge({ weather, loading }) {
  if (!weather && !loading) return null;

  return (
    <div className="flex items-center gap-2 bg-sky-50 text-sky-700 px-3 py-1.5 rounded-lg text-xs font-medium">
      <CloudSun size={15} />
      {loading ? "Loading weather..." : `${weather.temp}°C, ${weather.description}`}
    </div>
  );
}