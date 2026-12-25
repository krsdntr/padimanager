import { addDays, differenceInCalendarDays, parseISO, startOfDay } from 'date-fns';
import { Task } from '../types';

export type CyclePhaseStatus = 'upcoming' | 'active' | 'ready' | 'overdue_harvest';

export interface CycleMetrics {
  hst: number;
  progress: number;
  phaseStatus: CyclePhaseStatus;
  daysUntilStart: number;
  estimatedHarvestDate: Date;
}

export function getCycleMetrics(
  startDate: string,
  harvestAge: number,
  now: Date = new Date()
): CycleMetrics {
  const start = parseISO(startDate);
  const safeHarvestAge = harvestAge > 0 ? harvestAge : 120;
  const hst = differenceInCalendarDays(now, start);
  const estimatedHarvestDate = addDays(start, safeHarvestAge);

  if (hst < 0) {
    return {
      hst,
      progress: 0,
      phaseStatus: 'upcoming',
      daysUntilStart: Math.abs(hst),
      estimatedHarvestDate,
    };
  }

  const progress = Math.min(100, Math.max(0, Math.round((hst / safeHarvestAge) * 100)));

  let phaseStatus: CyclePhaseStatus = 'active';
  if (hst > safeHarvestAge + 7) {
    phaseStatus = 'overdue_harvest';
  } else if (hst >= safeHarvestAge) {
    phaseStatus = 'ready';
  }

  return {
    hst,
    progress,
    phaseStatus,
    daysUntilStart: 0,
    estimatedHarvestDate,
  };
}

export interface PartitionedTasks {
  overdueTasks: Task[];
  todayTasks: Task[];
  upcomingTasks: Task[];
}

export function partitionTasks(
  tasks: Task[],
  now: Date = new Date()
): PartitionedTasks {
  const todayStart = startOfDay(now).getTime();

  const sortChronological = (a: Task, b: Task) =>
    parseISO(a.scheduled_date).getTime() - parseISO(b.scheduled_date).getTime();

  const overdueTasks: Task[] = [];
  const todayTasks: Task[] = [];
  const upcomingTasks: Task[] = [];

  for (const task of tasks) {
    const taskDay = startOfDay(parseISO(task.scheduled_date)).getTime();

    if (taskDay < todayStart) {
      if (!task.is_completed) {
        overdueTasks.push(task);
      }
    } else if (taskDay === todayStart) {
      todayTasks.push(task);
    } else if (!task.is_completed) {
      upcomingTasks.push(task);
    }
  }

  return {
    overdueTasks: overdueTasks.sort(sortChronological),
    todayTasks: todayTasks.sort(sortChronological),
    upcomingTasks: upcomingTasks.sort(sortChronological),
  };
}
