require('./register.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { monthPageTarget } = require('../lib/month-pager.ts');

test('month swipe snaps back, commits one page, or follows a long drag', () => {
  assert.equal(monthPageTarget(0, 0.05, 0), 0);
  assert.equal(monthPageTarget(0, 0.18, 0), 1);
  assert.equal(monthPageTarget(0, -0.18, 0), -1);
  assert.equal(monthPageTarget(0, 0.04, -700), 1);
  assert.equal(monthPageTarget(0, -0.04, 700), -1);
  assert.equal(monthPageTarget(2, 3.6, 0), 4);
  assert.equal(monthPageTarget(2, 1.2, 0), 1);
  assert.equal(monthPageTarget(2, 0.2, 0), 0);
  // A strong flick wins over a short opposite drag.
  assert.equal(monthPageTarget(0, 0.4, 800), -1);
});
