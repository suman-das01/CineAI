import test from 'node:test';
import assert from 'node:assert/strict';
import { toHistoryEntry } from '../src/services/historyMapper.ts';

test('keep empty and missing results at zero', () => {
  const row = {prompt:'বাংলা সিনেমা', timestamp:'2026-12-31T12:00:00Z'};
  for (const ids of [undefined, null, [], [1, 2, 3]]) {
    assert.equal(toHistoryEntry({...row, recommendedMovieIds: ids}, 0).resultCount, ids?.length ?? 0);
  }
});
