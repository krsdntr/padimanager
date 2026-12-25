import { create } from 'zustand';
import { useLocationStore } from './locationStore';

const CACHE_KEY = 'padimanager_weather_cache_v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 menit

export interface WeatherData {
  temperature: number;
  windspeed: number;
  weathercode: number;
  is_day: number;
  precipitation_probability?: number;
  time?: string;
}

export interface DailyWeather {
  time: string;
  weathercode: number;
  temperature_2m_max: number;
  temperature_2m_min: number;
  precipitation_probability_max?: number;
}

interface WeatherCache {
  coordsKey: string;
  currentWeather: WeatherData;
  hourlyForecast: WeatherData[];
  dailyForecast: DailyWeather[];
  locationName: string;
  lastFetched: number;
}

interface WeatherState {
  currentWeather: WeatherData | null;
  hourlyForecast: WeatherData[];
  dailyForecast: DailyWeather[];
  locationName: string | null;
  coordsKey: string | null;
  lastFetched: number | null;
  isOfflineCache: boolean;
  isLoading: boolean;
  error: string | null;

  fetchWeather: (force?: boolean) => Promise<void>;
}

function makeCoordsKey(lat: number, lon: number): string {
  return `${lat.toFixed(2)},${lon.toFixed(2)}`;
}

function loadWeatherCache(): WeatherCache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.coordsKey === 'string' &&
      parsed.currentWeather &&
      Array.isArray(parsed.hourlyForecast) &&
      Array.isArray(parsed.dailyForecast) &&
      typeof parsed.lastFetched === 'number'
    ) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function saveWeatherCache(cache: WeatherCache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage errors
  }
}

const initialCache = typeof window !== 'undefined' ? loadWeatherCache() : null;

export const useWeatherStore = create<WeatherState>((set, get) => ({
  currentWeather: initialCache?.currentWeather ?? null,
  hourlyForecast: initialCache?.hourlyForecast ?? [],
  dailyForecast: initialCache?.dailyForecast ?? [],
  locationName: initialCache?.locationName ?? null,
  coordsKey: initialCache?.coordsKey ?? null,
  lastFetched: initialCache?.lastFetched ?? null,
  isOfflineCache: Boolean(initialCache),
  isLoading: false,
  error: null,

  fetchWeather: async (force = false) => {
    const { isLoading, lastFetched, coordsKey } = get();
    if (isLoading) return;

    const location = useLocationStore.getState();
    const currentCoordsKey = makeCoordsKey(location.lat, location.lon);
    const coordsChanged = coordsKey !== null && coordsKey !== currentCoordsKey;

    if (
      !force &&
      !coordsChanged &&
      lastFetched &&
      Date.now() - lastFetched < CACHE_TTL_MS &&
      get().currentWeather
    ) {
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current_weather=true&hourly=temperature_2m,weathercode,windspeed_10m,is_day,precipitation_probability&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`,
        { signal: controller.signal }
      );
      clearTimeout(timeout);

      if (!weatherRes.ok) {
        throw new Error('Gagal memuat data cuaca');
      }

      const data = await weatherRes.json();

      const now = new Date();
      const currentHourIndex = data.hourly.time.findIndex(
        (t: string) => new Date(t) >= now
      );
      const startIndex = currentHourIndex !== -1 ? currentHourIndex : 0;

      const hourlyForecast: WeatherData[] = [];
      for (let i = startIndex; i < startIndex + 15; i++) {
        if (data.hourly.time[i]) {
          hourlyForecast.push({
            time: data.hourly.time[i],
            temperature: data.hourly.temperature_2m[i],
            weathercode: data.hourly.weathercode[i],
            windspeed: data.hourly.windspeed_10m[i],
            is_day: data.hourly.is_day[i],
            precipitation_probability: data.hourly.precipitation_probability[i],
          });
        }
      }

      const dailyForecast: DailyWeather[] = [];
      for (let i = 0; i < 7; i++) {
        if (data.daily.time[i]) {
          dailyForecast.push({
            time: data.daily.time[i],
            weathercode: data.daily.weathercode[i],
            temperature_2m_max: data.daily.temperature_2m_max[i],
            temperature_2m_min: data.daily.temperature_2m_min[i],
            precipitation_probability_max: data.daily.precipitation_probability_max[i],
          });
        }
      }

      const locName = location.name || 'Lokasi Terkini';
      const nowMs = Date.now();
      const cache: WeatherCache = {
        coordsKey: currentCoordsKey,
        currentWeather: data.current_weather,
        hourlyForecast,
        dailyForecast,
        locationName: locName,
        lastFetched: nowMs,
      };
      saveWeatherCache(cache);

      set({
        ...cache,
        isOfflineCache: false,
        isLoading: false,
        error: null,
      });
    } catch {
      const cached = loadWeatherCache();
      if (cached) {
        set({
          ...cached,
          isOfflineCache: true,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          isOfflineCache: false,
          error: 'Gagal memuat cuaca. Periksa koneksi internet Anda.',
        });
      }
    }
  },
}));
