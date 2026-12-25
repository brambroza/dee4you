/** One scheduled job, as the database reports it. */
export interface SchedulerJob {
  job_name: string;
  schedule: string;
  active: boolean;
  last_run: string | null;
  last_status: string | null;
}

/** Thai label, how often it runs, and the longest normal gap between runs in minutes. */
export const SCHEDULER_JOBS: Record<string, { label: string; every: string; maxGapMinutes: number }> = {
  'expire-unpaid-bookings': { label: 'ยกเลิกการจองที่ไม่ชำระเงินตามเวลา', every: 'ทุก 5 นาที', maxGapMinutes: 15 },
  'close-past-stays': { label: 'ปิดการเข้าพักที่เลยวันออก', every: 'ทุกวัน 00:05 น.', maxGapMinutes: 25 * 60 },
  housekeeping: { label: 'ล้างข้อมูลชั่วคราว', every: 'ทุกชั่วโมง', maxGapMinutes: 125 },
};

/** State of a job for the back office. */
export type SchedulerHealth = 'ok' | 'waiting' | 'failed' | 'late' | 'off';

/** Thai text of each state. */
export const SCHEDULER_HEALTH_TEXT: Record<SchedulerHealth, string> = {
  ok: 'ทำงานปกติ',
  waiting: 'รอรอบแรก',
  failed: 'รอบล่าสุดล้มเหลว',
  late: 'ไม่ได้ทำงานตามรอบ',
  off: 'ปิดอยู่',
};

/**
 * Judge a job from its last run.
 * @param job job row from scheduler_status
 * @param now current time
 * @returns "off" when switched off, "waiting" before the first run, "failed"
 *   when the last run failed, "late" when the last run is older than the
 *   normal gap, otherwise "ok"
 */
export function schedulerHealth(job: SchedulerJob, now: Date = new Date()): SchedulerHealth {
  if (!job.active) return 'off';
  if (!job.last_run) return 'waiting';
  if (job.last_status === 'failed') return 'failed';
  const gap = SCHEDULER_JOBS[job.job_name]?.maxGapMinutes ?? 24 * 60;
  const last = new Date(job.last_run).getTime();
  return Number.isFinite(last) && now.getTime() - last <= gap * 60_000 ? 'ok' : 'late';
}

/**
 * The jobs that need attention, missing ones included.
 * @param jobs rows from scheduler_status
 * @param now current time
 * @returns names of jobs that are missing, off, failed or late
 */
export function schedulerProblems(jobs: SchedulerJob[], now: Date = new Date()): string[] {
  return Object.keys(SCHEDULER_JOBS).filter((name) => {
    const job = jobs.find((row) => row.job_name === name);
    return !job || ['off', 'failed', 'late'].includes(schedulerHealth(job, now));
  });
}
