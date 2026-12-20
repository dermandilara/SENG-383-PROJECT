import { expect, test } from 'vitest';
import { mondayOf } from './weekStart';
test('weekly schedule starts on Monday', () => {
  expect(mondayOf(new Date(2026, 10, 7))).toBe('2026-11-02');
  expect(mondayOf(new Date(2026, 10, 9))).toBe('2026-11-09');
});

import { shiftWeek, weekDays, localDateKey } from './weekStart';
test('seven day calendar starts on Monday and ends Sunday', () => {
  const days=weekDays('2026-11-16');
  expect(days).toHaveLength(7);
  expect(days[0].date).toBe('2026-11-16');
  expect(days[6].date).toBe('2026-11-22');
});
test('previous/next week navigation', () => {
  expect(shiftWeek('2026-11-16',-1)).toBe('2026-11-09');
  expect(shiftWeek('2026-11-16',1)).toBe('2026-11-23');
});

test('calendar groups events by browser-local day', () => {
  expect(localDateKey(new Date(2026, 10, 18, 23, 30))).toBe('2026-11-18');
});

import { weekRangeQuery } from './weekStart';
test('events query covers local Monday 00:00 up to the next local Monday', () => {
  const params = new URLSearchParams(weekRangeQuery('2026-11-16'));
  expect(params.get('week')).toBe('2026-11-16');
  const from = new Date(params.get('from')), to = new Date(params.get('to'));
  expect([localDateKey(from), from.getHours(), from.getMinutes()]).toEqual(['2026-11-16', 0, 0]);
  expect([localDateKey(to), to.getHours()]).toEqual(['2026-11-23', 0]);
});
