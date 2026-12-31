import test from 'node:test';
import assert from 'node:assert/strict';
import { toHistoryEntry } from '../src/services/historyMapper.ts';

test('prefer persisted IDs and separate same-time entries', () => {
  const row = {prompt:'বাংলা সিনেমা', timestamp:'2026-12-31T12:00:00Z'};
  assert.equal(toHistoryEntry({...row, _id:'mongo'}, 0).id, 'mongo');
  assert.equal(toHistoryEntry({...row, id:'local'}, 0).id, 'local');
  assert.notEqual(toHistoryEntry(row, 0).id, toHistoryEntry(row, 1).id);
});
