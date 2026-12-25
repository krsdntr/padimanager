import { addDays, format, parseISO } from 'date-fns';
import { Task } from '../types';

export function buildGoogleCalendarUrl(task: Task): string {
  const taskDate = parseISO(task.scheduled_date);
  const start = format(taskDate, 'yyyyMMdd');
  const end = format(addDays(taskDate, 1), 'yyyyMMdd');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: task.title,
    dates: `${start}/${end}`,
    details: task.description || '',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function formatUtcTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

export function buildIcsContent(
  tasks: Task[],
  calendarName: string = 'PadiManager',
  now: Date = new Date()
): string {
  const dtstamp = formatUtcTimestamp(now);
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PadiManager//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
  ];

  for (const task of tasks) {
    const taskDate = parseISO(task.scheduled_date);
    const dtstart = format(taskDate, 'yyyyMMdd');
    const dtend = format(addDays(taskDate, 1), 'yyyyMMdd');

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${escapeIcsText(task.id)}@padimanager.local`);
    lines.push(`DTSTAMP:${dtstamp}`);
    lines.push(`DTSTART;VALUE=DATE:${dtstart}`);
    lines.push(`DTEND;VALUE=DATE:${dtend}`);
    lines.push(`SUMMARY:${escapeIcsText(task.title)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(task.description || '')}`);
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
