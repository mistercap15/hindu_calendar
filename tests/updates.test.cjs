const assert = require('node:assert/strict');
const { test } = require('node:test');
const configure = require('../app.config.js');
const base = require('../app.json').expo;
const profiles = require('../eas.json').build;

test('release config points to the linked project and isolates native runtimes', () => {
  const config = configure({ config: base });
  assert.equal(config.updates.enabled, true);
  assert.equal(config.updates.url, `https://u.expo.dev/${base.extra.eas.projectId}`);
  assert.deepEqual(config.runtimeVersion, { policy: 'fingerprint' });
  assert.equal(config.updates.fallbackToCacheTimeout, 0);
  assert.equal(profiles.production.channel, 'production');
  assert.equal(profiles.preview.channel, 'preview');
});

test('unlinked cloud releases fail rather than shipping an OTA-disabled APK', () => {
  const original = process.env.EAS_BUILD;
  const projectId = process.env.EAS_PROJECT_ID;
  process.env.EAS_BUILD = 'true';
  delete process.env.EAS_PROJECT_ID;
  try { assert.throws(() => configure({ config: {} }), /Link OTA hosting/); }
  finally {
    if (original === undefined) delete process.env.EAS_BUILD;
    else process.env.EAS_BUILD = original;
    if (projectId !== undefined) process.env.EAS_PROJECT_ID = projectId;
  }
});
