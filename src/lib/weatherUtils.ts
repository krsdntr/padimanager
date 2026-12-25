import { format, parseISO } from 'date-fns';
import { Task } from '../types';

export type WeatherCategory =
  | 'clear'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'heavy_rain'
  | 'storm'
  | 'snow';

export interface WeatherInfo {
  label: string;
  category: WeatherCategory;
}

export interface WeatherSnapshot {
  weathercode: number;
  precipitation_probability?: number;
}

export interface DailyForecastItem {
  time: string;
  weathercode: number;
  precipitation_probability_max?: number;
}

export interface HourlyForecastItem {
  time?: string;
  weathercode: number;
  precipitation_probability?: number;
}

export interface TaskWeatherWarning {
  severity: 'warning' | 'danger' | 'good';
  message: string;
  suggestReschedule: boolean;
}

export const WMO_WEATHER_MAP: Record<number, WeatherInfo> = {
  0: { label: 'Cerah', category: 'clear' },
  1: { label: 'Cerah Berawan', category: 'clear' },
  2: { label: 'Berawan Sebagian', category: 'cloudy' },
  3: { label: 'Mendung', category: 'cloudy' },
  45: { label: 'Kabut', category: 'fog' },
  48: { label: 'Kabut Tebal', category: 'fog' },
  51: { label: 'Gerimis Ringan', category: 'drizzle' },
  53: { label: 'Gerimis Sedang', category: 'drizzle' },
  55: { label: 'Gerimis Lebat', category: 'drizzle' },
  56: { label: 'Gerimis Beku Ringan', category: 'drizzle' },
  57: { label: 'Gerimis Beku Lebat', category: 'drizzle' },
  61: { label: 'Hujan Ringan', category: 'rain' },
  63: { label: 'Hujan Sedang', category: 'rain' },
  65: { label: 'Hujan Lebat', category: 'heavy_rain' },
  66: { label: 'Hujan Beku Ringan', category: 'rain' },
  67: { label: 'Hujan Beku Lebat', category: 'heavy_rain' },
  71: { label: 'Salju Ringan', category: 'snow' },
  73: { label: 'Salju Sedang', category: 'snow' },
  75: { label: 'Salju Lebat', category: 'snow' },
  77: { label: 'Butiran Salju', category: 'snow' },
  80: { label: 'Hujan Lokal Ringan', category: 'rain' },
  81: { label: 'Hujan Lokal Sedang', category: 'rain' },
  82: { label: 'Hujan Lokal Deras', category: 'heavy_rain' },
  85: { label: 'Hujan Salju Ringan', category: 'snow' },
  86: { label: 'Hujan Salju Lebat', category: 'snow' },
  95: { label: 'Badai Petir', category: 'storm' },
  96: { label: 'Badai Petir & Hujan Es', category: 'storm' },
  99: { label: 'Badai Petir Hebat', category: 'storm' },
};

const UNKNOWN_WEATHER: WeatherInfo = {
  label: 'Cuaca Tidak Diketahui',
  category: 'cloudy',
};

export function getWeatherInfo(code: number | undefined | null): WeatherInfo {
  if (typeof code !== 'number' || !Number.isFinite(code)) {
    return UNKNOWN_WEATHER;
  }
  return WMO_WEATHER_MAP[code] || UNKNOWN_WEATHER;
}

const WET_CATEGORIES = new Set<WeatherCategory>(['rain', 'heavy_rain', 'storm']);

export function getWeatherAdvisory(
  current: WeatherSnapshot | null,
  hourly: WeatherSnapshot[] = []
): string | null {
  const nextSixHours = hourly.slice(0, 6);
  const currentInfo = current ? getWeatherInfo(current.weathercode) : null;

  const hasStorm =
    currentInfo?.category === 'storm' ||
    nextSixHours.some((h) => getWeatherInfo(h.weathercode).category === 'storm');

  if (hasStorm) {
    return 'Waspada badai petir — hindari berada di sawah terbuka dan tunda pemupukan maupun penyemprotan.';
  }

  const highRainProb = nextSixHours.some(
    (h) => (h.precipitation_probability ?? 0) >= 60
  );
  const hasWetWeather =
    (currentInfo !== null && WET_CATEGORIES.has(currentInfo.category)) ||
    nextSixHours.some((h) => WET_CATEGORIES.has(getWeatherInfo(h.weathercode).category));

  if (highRainProb || hasWetWeather) {
    return 'Peluang hujan tinggi dalam 6 jam ke depan — tunda pemupukan Urea dan penyemprotan pestisida agar tidak tercuci.';
  }

  return null;
}

export function getTaskWeatherWarning(
  task: Task,
  dailyForecast: DailyForecastItem[],
  hourlyForecast: HourlyForecastItem[] = [],
  now: Date = new Date()
): TaskWeatherWarning | null {
  if (task.is_completed || dailyForecast.length === 0) {
    return null;
  }

  const taskDayKey = format(parseISO(task.scheduled_date), 'yyyy-MM-dd');
  const todayKey = format(now, 'yyyy-MM-dd');
  const day = dailyForecast.find(
    (d) => format(parseISO(d.time), 'yyyy-MM-dd') === taskDayKey
  );

  if (!day) {
    return null;
  }

  const dayInfo = getWeatherInfo(day.weathercode);
  let precipProb = day.precipitation_probability_max ?? 0;
  let hasStorm = dayInfo.category === 'storm';
  let isWet = WET_CATEGORIES.has(dayInfo.category);

  if (taskDayKey === todayKey && hourlyForecast.length > 0) {
    const windowHours = hourlyForecast.slice(0, 8);
    const maxHourlyProb = Math.max(
      ...windowHours.map((h) => h.precipitation_probability ?? 0)
    );
    precipProb = Math.max(precipProb, maxHourlyProb);
    if (windowHours.some((h) => getWeatherInfo(h.weathercode).category === 'storm')) {
      hasStorm = true;
    }
    if (windowHours.some((h) => WET_CATEGORIES.has(getWeatherInfo(h.weathercode).category))) {
      isWet = true;
    }
  }

  if (task.type === 'fertilizer' || task.type === 'pest_control') {
    const actionName = task.type === 'fertilizer' ? 'pemupukan' : 'penyemprotan';
    if (hasStorm || precipProb >= 75) {
      return {
        severity: 'danger',
        message: hasStorm
          ? `Waspada badai petir — tunda ${actionName} ke hari berikutnya.`
          : `Peluang hujan ${precipProb}% — risiko ${actionName} tercuci sangat tinggi.`,
        suggestReschedule: true,
      };
    }
    if (isWet || precipProb >= 60) {
      return {
        severity: 'warning',
        message: `Berpotensi ${dayInfo.label.toLowerCase()} (${precipProb}%) — pertimbangkan geser jadwal ${actionName}.`,
        suggestReschedule: true,
      };
    }
    return null;
  }

  if (task.type === 'harvest') {
    if (hasStorm || isWet || precipProb >= 60) {
      return {
        severity: 'warning',
        message: `Prakiraan ${dayInfo.label.toLowerCase()} (${precipProb}%) — siapkan terpal & tunda penjemuran gabah.`,
        suggestReschedule: false,
      };
    }
    if (
      (dayInfo.category === 'clear' || dayInfo.category === 'cloudy') &&
      precipProb <= 20
    ) {
      return {
        severity: 'good',
        message: `Cuaca ${dayInfo.label.toLowerCase()} (${precipProb}%) — ideal untuk panen dan penjemuran gabah.`,
        suggestReschedule: false,
      };
    }
  }

  return null;
}
