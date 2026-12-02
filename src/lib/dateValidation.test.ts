import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidCalendarDate } from './dateValidation';

test('accepts valid ISO calendar dates and optional empty dates', () => {
  assert.equal(isValidCalendarDate('2026-11-12'), true);
  assert.equal(isValidCalendarDate('2000-02-29'), true);
  assert.equal(isValidCalendarDate('2024-02-29'), true);
  assert.equal(isValidCalendarDate(''), true);
});

test('rejects impossible calendar dates and malformed formats', () => {
  for (const value of ['2025-02-29', '2026-02-30', '2026-13-01', '2026-00-10', '12/11/2026', '2026-1-2']) {
    assert.equal(isValidCalendarDate(value), false, value);
  }
});
