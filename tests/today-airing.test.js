import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { loadTodayAiring } from '../src/anilist.js';

test('consulta los episodios del día completo y conserva los ya emitidos', async () => {
 const now = new Date(2025, 3, 9, 18, 0);
 const start = new Date(2025, 3, 9).getTime() / 1000;
 const end = new Date(2025, 3, 10).getTime() / 1000;
 let variables;
 const fetcher = async (_url, options) => {
  variables = JSON.parse(options.body).variables;
  return { ok: true, json: async () => ({ data: { Page: { airingSchedules: [{ mediaId: 1, episode: 3, airingAt: start + 3600 }] } } }) };
 };
 const result = await loadTodayAiring([1], now, fetcher);
 assert.deepEqual(variables.ids, [1]);
 assert.equal(variables.start, start - 1);
 assert.equal(variables.end, end);
 assert.equal(result[1].episode, 3);
});
