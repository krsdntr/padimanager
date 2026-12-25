import { describe, it, expect } from 'vitest';
import { getWeatherInfo, getWeatherAdvisory, getTaskWeatherWarning } from '../weatherUtils';
import { Task } from '../../types';

const makeTask = (type: Task['type'], date: string, completed = false): Task => ({
  id: 't1',
  cycle_id: 'c1',
  day_offset: 14,
  scheduled_date: date,
  type,
  title: 'Test',
  description: '',
  is_completed: completed,
});

describe('weatherUtils', () => {
  it('memetakan kode hujan lebat dan badai dengan benar (tidak fallback ke Cerah)', () => {
    expect(getWeatherInfo(65).category).toBe('heavy_rain');
    expect(getWeatherInfo(65).label).toBe('Hujan Lebat');
    expect(getWeatherInfo(82).category).toBe('heavy_rain');
    expect(getWeatherInfo(96).category).toBe('storm');
    expect(getWeatherInfo(99).category).toBe('storm');
    expect(getWeatherInfo(53).category).toBe('drizzle');
    expect(getWeatherInfo(55).category).toBe('drizzle');
    expect(getWeatherInfo(48).category).toBe('fog');
  });

  it('mengembalikan Cuaca Tidak Diketahui untuk kode yang belum dikenali', () => {
    const info = getWeatherInfo(999);
    expect(info.label).toBe('Cuaca Tidak Diketahui');
    expect(info.category).toBe('cloudy');
    expect(getWeatherInfo(null).label).toBe('Cuaca Tidak Diketahui');
    expect(getWeatherInfo(undefined).label).toBe('Cuaca Tidak Diketahui');
  });

  it('memberikan peringatan badai bila ada kode badai pada 6 jam ke depan', () => {
    const msg = getWeatherAdvisory(
      { weathercode: 1 },
      [
        { weathercode: 2, precipitation_probability: 20 },
        { weathercode: 95, precipitation_probability: 80 },
      ]
    );
    expect(msg).toContain('badai petir');
  });

  it('memberikan saran tunda pemupukan bila peluang hujan >= 60%', () => {
    const msg = getWeatherAdvisory(
      { weathercode: 2 },
      [
        { weathercode: 2, precipitation_probability: 10 },
        { weathercode: 3, precipitation_probability: 65 },
      ]
    );
    expect(msg).toContain('tunda pemupukan');
  });

  it('mengembalikan null bila cuaca cerah dan peluang hujan rendah', () => {
    const msg = getWeatherAdvisory(
      { weathercode: 0 },
      [
        { weathercode: 0, precipitation_probability: 10 },
        { weathercode: 1, precipitation_probability: 20 },
      ]
    );
    expect(msg).toBeNull();
  });

  it('memberikan peringatan tugas pemupukan dan rekomendasi panen sesuai cuaca harian', () => {
    const daily = [
      { time: '2026-07-01', weathercode: 63, precipitation_probability_max: 80 },
      { time: '2026-07-02', weathercode: 0, precipitation_probability_max: 10 },
    ];
    const now = new Date('2026-07-01T08:00:00');

    const fertWarn = getTaskWeatherWarning(
      makeTask('fertilizer', '2026-07-01T00:00:00'),
      daily,
      [],
      now
    );
    expect(fertWarn?.severity).toBe('danger');
    expect(fertWarn?.suggestReschedule).toBe(true);

    const harvestGood = getTaskWeatherWarning(
      makeTask('harvest', '2026-07-02T00:00:00'),
      daily,
      [],
      now
    );
    expect(harvestGood?.severity).toBe('good');
    expect(harvestGood?.suggestReschedule).toBe(false);

    const completedTask = getTaskWeatherWarning(
      makeTask('fertilizer', '2026-07-01T00:00:00', true),
      daily,
      [],
      now
    );
    expect(completedTask).toBeNull();
  });
});
