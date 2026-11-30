require('./register.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { getFestivals, getFestivalsAsync, cachedFestivals } = require('../lib/festivals.ts');

test('yielding festival scan agrees with synchronous results and allows timers to run', async () => {
  const start = new Date(2027, 0, 1), end = new Date(2027, 11, 31);
  let ticks = 0;
  const timer = setInterval(() => ticks++, 0);
  try {
    const result = await getFestivalsAsync(start, end, 23.0225, 72.5714);
    assert.ok(ticks > 1, 'cold scan must yield to the event loop');
    delete require.cache[require.resolve('../lib/festivals.ts')];
    const freshEngine = require('../lib/festivals.ts');
    assert.deepEqual(result, freshEngine.getFestivals(start, end, 23.0225, 72.5714));
    assert.strictEqual(result, cachedFestivals(start, end, 23.0225, 72.5714));
    const day = new Date(2027, 9, 29);
    const byId = items => [...items].sort((a, b) => a.id.localeCompare(b.id));
    assert.deepEqual(byId(getFestivals(day, day, 23.0225, 72.5714)), byId(result.filter(o => o.date.getTime() === day.getTime())));
  } finally { clearInterval(timer); }
});

test('cancelled scans stop without publishing incomplete results', async () => {
  const start = new Date(2030, 0, 1), end = new Date(2030, 11, 31);
  const controller = new AbortController();
  const pending = getFestivalsAsync(start, end, 19.076, 72.8777, controller.signal);
  controller.abort();
  assert.equal(await pending, undefined);
  assert.equal(cachedFestivals(start, end, 19.076, 72.8777), undefined);
});
