import React, { useEffect, useState } from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Sun,
  Loader2,
  MapPin,
  Droplets,
  Clock,
  CalendarDays,
  RefreshCw,
  AlertTriangle,
  WifiOff,
} from 'lucide-react';
import { useWeatherStore } from '../store/weatherStore';
import { useLocationStore } from '../store/locationStore';
import { getWeatherAdvisory, getWeatherInfo, WeatherCategory } from '../lib/weatherUtils';
import LocationPickerModal from './LocationPickerModal';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

function renderWeatherIcon(category: WeatherCategory, size = 24) {
  switch (category) {
    case 'clear':
      return <Sun size={size} className="text-amber-500" />;
    case 'cloudy':
      return <Cloud size={size} className="text-stone-500" />;
    case 'fog':
      return <CloudFog size={size} className="text-stone-400" />;
    case 'drizzle':
      return <CloudDrizzle size={size} className="text-sky-500" />;
    case 'rain':
      return <CloudRain size={size} className="text-blue-500" />;
    case 'heavy_rain':
      return <CloudRain size={size} className="text-blue-700" />;
    case 'storm':
      return <CloudLightning size={size} className="text-indigo-600" />;
    case 'snow':
      return <CloudSnow size={size} className="text-sky-400" />;
  }
}

export default function WeatherWidget() {
  const {
    currentWeather,
    hourlyForecast,
    dailyForecast,
    lastFetched,
    isOfflineCache,
    isLoading,
    error,
    fetchWeather,
  } = useWeatherStore();
  const { name: locName, lat, lon, hasInitialized, initLocation } = useLocationStore();

  const [activeView, setActiveView] = useState<'hourly' | 'daily'>('hourly');
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  useEffect(() => {
    const sync = async () => {
      if (!hasInitialized) {
        await initLocation();
      }
      await fetchWeather();
    };
    void sync();
  }, [hasInitialized, initLocation, fetchWeather, lat, lon]);

  if (isLoading && !currentWeather) {
    return (
      <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-[2rem] bg-white border border-emerald-100 shadow-sm p-6">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-500 mb-2" />
        <span className="text-xs font-medium text-stone-500">Memuat cuaca...</span>
      </div>
    );
  }

  const weatherInfo = getWeatherInfo(currentWeather?.weathercode);
  const currentPrecip = hourlyForecast[0]?.precipitation_probability ?? 0;
  const advisory = currentWeather ? getWeatherAdvisory(currentWeather, hourlyForecast) : null;

  return (
    <div className="flex flex-col h-full bg-white border border-emerald-100 rounded-[2rem] shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-center justify-between bg-white z-10 shrink-0 border-b border-stone-50 gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2.5 bg-emerald-50 rounded-2xl text-emerald-600 shrink-0">
            {renderWeatherIcon(weatherInfo.category, 24)}
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-black text-stone-800 text-2xl tracking-tighter">
                {currentWeather ? `${Math.round(currentWeather.temperature)}°` : '--'}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500 truncate">
                {weatherInfo.label}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <button
                onClick={() => setIsPickerOpen(true)}
                className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 underline decoration-emerald-200 underline-offset-2"
                title="Ubah lokasi lahan"
              >
                <MapPin size={10} /> {locName || 'Pilih Lokasi'}
              </button>
              {isOfflineCache && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-700">
                  <WifiOff size={9} /> Offline
                </span>
              )}
              {lastFetched && (
                <span className="text-[10px] text-stone-400">
                  {format(new Date(lastFetched), 'HH:mm')}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex flex-col items-end justify-center">
            <span className="text-[9px] uppercase tracking-widest text-stone-400 font-bold mb-0.5">
              Hujan
            </span>
            <span className="text-sm font-black text-emerald-600 flex items-center gap-1">
              <Droplets size={14} /> {currentPrecip}%
            </span>
          </div>
          <button
            onClick={() => void fetchWeather(true)}
            disabled={isLoading}
            className="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors disabled:opacity-50"
            title="Perbarui cuaca"
            aria-label="Perbarui cuaca"
          >
            <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Advisory banner */}
      {advisory && (
        <div className="mx-4 mt-3 flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] font-medium text-amber-900 leading-snug shrink-0">
          <AlertTriangle size={14} className="text-amber-600 shrink-0 mt-0.5" />
          <span>{advisory}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex px-4 pt-3 pb-2 gap-2 bg-stone-50/50 shrink-0">
        <button
          onClick={() => setActiveView('hourly')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold rounded-xl transition-all ${
            activeView === 'hourly'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200'
              : 'bg-white text-stone-500 border border-stone-200 hover:bg-stone-50'
          }`}
        >
          <Clock size={14} /> 15 Jam
        </button>
        <button
          onClick={() => setActiveView('daily')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold rounded-xl transition-all ${
            activeView === 'daily'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200'
              : 'bg-white text-stone-500 border border-stone-200 hover:bg-stone-50'
          }`}
        >
          <CalendarDays size={14} /> 7 Hari
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex flex-col justify-center bg-stone-50/50 p-4 relative">
        {error && !currentWeather ? (
          <div className="bg-red-50 p-3 rounded-xl text-center text-xs font-medium text-red-600 space-y-2">
            <p>{error}</p>
            <button
              onClick={() => void fetchWeather(true)}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-red-600 border border-red-200 hover:bg-red-100"
            >
              Coba Lagi
            </button>
          </div>
        ) : activeView === 'hourly' ? (
          <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar snap-x items-stretch w-full h-full">
            {hourlyForecast.map((hour, idx) => {
              const info = getWeatherInfo(hour.weathercode);
              const time = hour.time ? format(parseISO(hour.time), 'HH:mm') : '';
              const precip = hour.precipitation_probability ?? 0;

              return (
                <div
                  key={idx}
                  className="flex shrink-0 w-[90px] flex-col items-center justify-between bg-white py-4 px-2 rounded-xl border border-stone-100 shadow-sm snap-start gap-2"
                >
                  <span className="text-[10px] font-bold text-stone-400">
                    {idx === 0 ? 'Sekarang' : time}
                  </span>
                  {renderWeatherIcon(info.category, 24)}
                  <div className="flex flex-col items-center">
                    <span className="text-xs font-black text-emerald-600 mb-0.5">
                      <Droplets size={10} className="inline mr-0.5" />
                      {precip}%
                    </span>
                    <span className="text-sm font-bold text-stone-700">
                      {Math.round(hour.temperature)}°
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar snap-x items-stretch w-full h-full">
            {dailyForecast.map((day, idx) => {
              const info = getWeatherInfo(day.weathercode);
              const dayName =
                idx === 0
                  ? 'Hari Ini'
                  : format(parseISO(day.time), 'EEEE', { locale: id });
              const precip = day.precipitation_probability_max ?? 0;

              return (
                <div
                  key={idx}
                  className="flex shrink-0 w-[90px] flex-col items-center justify-between bg-white py-4 px-2 rounded-xl border border-stone-100 shadow-sm snap-start gap-2"
                >
                  <span className="text-[10px] font-bold text-stone-600 truncate w-full text-center">
                    {dayName}
                  </span>
                  {renderWeatherIcon(info.category, 24)}
                  <div className="flex flex-col items-center w-full">
                    <span className="text-xs font-black text-emerald-600 mb-0.5">
                      <Droplets size={10} className="inline mr-0.5" />
                      {precip}%
                    </span>
                    <div className="flex items-center gap-1.5 text-xs font-bold w-full justify-center">
                      <span className="text-stone-400">
                        {Math.round(day.temperature_2m_min)}°
                      </span>
                      <span className="text-stone-700">
                        {Math.round(day.temperature_2m_max)}°
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isPickerOpen && <LocationPickerModal onClose={() => setIsPickerOpen(false)} />}

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .custom-scrollbar::-webkit-scrollbar {
          height: 4px;
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #e7e5e4;
          border-radius: 20px;
        }
      `,
        }}
      />
    </div>
  );
}
