import { describe, it, expect } from 'vitest';
import { buildGoogleCalendarUrl, buildIcsContent, escapeIcsText } from '../calendarExport';
import { Task } from '../../types';

const sampleTask: Task = {
  id: 'task-1',
  cycle_id: 'cycle-1',
  day_offset: 14,
  scheduled_date: '2026-07-15T00:00:00',
  type: 'fertilizer',
  title: 'Pemupukan Susulan 1, Tahap Awal',
  description: 'Urea 100 kg; NPK 150 kg\nAplikasikan pagi hari.',
  is_completed: false,
};

describe('calendarExport', () => {
  it('membuat URL Google Calendar format all-day tanpa suffix Z', () => {
    const url = buildGoogleCalendarUrl(sampleTask);
    expect(url).toContain('https://calendar.google.com/calendar/render?');
    expect(url).toContain('action=TEMPLATE');
    expect(url).toContain('dates=20260715%2F20260716');
    expect(url).not.toContain('T000000Z');
  });

  it('melakukan escape karakter khusus RFC 5545 pada teks ICS', () => {
    expect(escapeIcsText('A, B; C\\D\nE')).toBe('A\\, B\\; C\\\\D\\nE');
  });

  it('menghasilkan konten .ics valid dengan multiple event dan all-day DTSTART/DTEND', () => {
    const task2: Task = {
      ...sampleTask,
      id: 'task-2',
      scheduled_date: '2026-07-31T00:00:00',
      title: 'Penyiangan',
      description: 'Bersihkan gulma.',
    };
    const ics = buildIcsContent([sampleTask, task2], 'PadiManager - Inpari 32', new Date('2026-07-01T00:00:00Z'));
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('PRODID:-//PadiManager//ID');
    expect(ics).toContain('X-WR-CALNAME:PadiManager - Inpari 32');
    expect(ics).toContain('DTSTART;VALUE=DATE:20260715');
    expect(ics).toContain('DTEND;VALUE=DATE:20260716');
    expect(ics).toContain('DTSTART;VALUE=DATE:20260731');
    expect(ics).toContain('DTEND;VALUE=DATE:20260801');
    expect(ics).toContain('SUMMARY:Pemupukan Susulan 1\\, Tahap Awal');
    expect(ics).toContain('DESCRIPTION:Urea 100 kg\\; NPK 150 kg\\nAplikasikan pagi hari.');
    expect(ics).toContain('END:VCALENDAR');
    expect(ics.match(/BEGIN:VEVENT/g)?.length).toBe(2);
  });
});
