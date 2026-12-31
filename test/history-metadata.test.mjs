import test from 'node:test';
import assert from 'node:assert/strict';
import { toHistoryEntry } from '../src/services/historyMapper.ts';

test('preserve multilingual prompts and exclude backend metadata', () => {
  const row = {prompt:'বাংলা সিনেমা', timestamp:'2026-12-31T12:00:00Z'};
  const entry = toHistoryEntry({...row, mood:'happy', _id:'x', userId:'private'}, 0);
  assert.deepEqual(entry, {...row, id:'x', mood:'happy', resultCount:0});
});
