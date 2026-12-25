import { describe, it, expect } from 'vitest';
import { getCycleMetrics, partitionTasks } from '../cycleUtils';
import { Task } from '../../types';

function makeTask(id: string, date: string, isCompleted = false): Task {
  return {
    id,
    cycle_id: 'c1',
    day_offset: 0,
    scheduled_date: date,
    type: 'water',
    title: `Task ${id}`,
    description: 'desc',
    is_completed: isCompleted,
  };
}

describe('cycleUtils', () => {
  it('menangani jadwal tanam di masa depan sebagai phase upcoming', () => {
    const now = new Date('2026-06-01T10:00:00');
    const metrics = getCycleMetrics('2026-06-06', 120, now);
    expect(metrics.hst).toBe(-5);
    expect(metrics.progress).toBe(0);
    expect(metrics.phaseStatus).toBe('upcoming');
    expect(metrics.daysUntilStart).toBe(5);
  });

  it('menghitung progres dan status aktif secara akurat', () => {
    const now = new Date('2026-06-30T23:59:00');
    const metrics = getCycleMetrics('2026-06-01', 120, now);
    expect(metrics.hst).toBe(29);
    expect(metrics.progress).toBe(24);
    expect(metrics.phaseStatus).toBe('active');
    expect(metrics.daysUntilStart).toBe(0);
  });

  it('menandai siklus siap panen dan melewati estimasi panen', () => {
    const ready = getCycleMetrics('2026-01-01', 120, new Date('2026-05-01T08:00:00'));
    expect(ready.hst).toBe(120);
    expect(ready.progress).toBe(100);
    expect(ready.phaseStatus).toBe('ready');

    const overdue = getCycleMetrics('2026-01-01', 120, new Date('2026-05-15T08:00:00'));
    expect(overdue.phaseStatus).toBe('overdue_harvest');
  });

  it('memisahkan tugas terlewat, hari ini, dan mendatang dengan benar', () => {
    const now = new Date('2026-06-10T12:00:00');
    const tasks: Task[] = [
      makeTask('done-past', '2026-06-05T08:00:00', true),
      makeTask('late-2', '2026-06-09T08:00:00', false),
      makeTask('late-1', '2026-06-07T08:00:00', false),
      makeTask('today-1', '2026-06-10T01:00:00', false),
      makeTask('today-done', '2026-06-10T22:00:00', true),
      makeTask('next-2', '2026-06-20T08:00:00', false),
      makeTask('next-1', '2026-06-12T08:00:00', false),
      makeTask('next-done', '2026-06-11T08:00:00', true),
    ];

    const result = partitionTasks(tasks, now);
    expect(result.overdueTasks.map((t) => t.id)).toEqual(['late-1', 'late-2']);
    expect(result.todayTasks.map((t) => t.id)).toEqual(['today-1', 'today-done']);
    expect(result.upcomingTasks.map((t) => t.id)).toEqual(['next-1', 'next-2']);
  });
});
