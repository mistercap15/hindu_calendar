require('./register.cjs');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { getFestivals, getFestivalMeta } = require('../lib/festivals.ts');
const { getPanchang, getTithiAtSunrise } = require('../lib/panchang.ts');
const { addDays } = require('../lib/format.ts');
const lat = 28.6139, lng = 77.2090;
const date = (m, d) => new Date(2026, m - 1, d);
const key = o => `${o.id}:${o.date.getFullYear()}-${o.date.getMonth()+1}-${o.date.getDate()}`;
const all = getFestivals(date(1, 1), date(12, 31), lat, lng);

test('known Delhi 2026 dates, including skipped Pratipada and added festivals', () => {
  // References: docs/calendar-audit.md. These are external-date assertions,
  // not snapshots of the implementation.
  for (const [id,m,d] of [
    ['maha-shivaratri',2,15], ['holika',3,3], ['holi',3,4], ['ganga-dussehra',5,25], ['ugadi',3,19], ['chaitra-navaratri',3,19],
    ['ramnavami',3,26], ['hanuman-jayanti',4,2], ['akshaya-tritiya',4,19],
    ['narasimha-jayanti',4,30], ['radhashtami',9,19],
    ['maha-navami',10,19], ['dussehra',10,20], ['sharad-purnima',10,25],
    ['diwali',11,8], ['bhai-dooj',11,11],
  ]) assert.ok(all.some(o => key(o) === `${id}:2026-${m}-${d}`), `${id}: expected ${m}/${d}`);
});

test('one-day queries agree with annual results for every day', () => {
  for (let day=date(1,1); day<=date(12,31); day=addDays(day,1)) {
    const expected=all.filter(o=>o.date.getTime()===day.getTime()).map(key).sort();
    assert.deepEqual(getFestivals(day,day,lat,lng).map(key).sort(),expected,day.toDateString());
  }
});

test('monthly observances survive coinciding festivals and leap months', () => {
  for (const id of ['purnima','amavasya','vinayaka-chaturthi','masik-durgashtami','skanda-sashti']) {
    const count=all.filter(o=>o.id===id).length;
    assert.ok(count>=12 && count<=13,`${id}: ${count}`);
  }
  const shivaratri=getFestivals(date(2,15),date(2,15),lat,lng).map(o=>o.id);
  assert.ok(shivaratri.includes('maha-shivaratri'));
  assert.ok(shivaratri.includes('masik-shivaratri'));
  assert.ok(all.some(o=>o.name==='Padmini Ekadashi'));
  assert.ok(all.some(o=>o.name==='Parama Ekadashi'));
});

test('solar ingresses and added festivals have working detail metadata', () => {
  assert.equal(all.filter(o=>o.category==='solar').length,12);
  for (const o of all) assert.ok(getFestivalMeta(o.id),o.id);
  assert.equal(new Set(all.map(key)).size,all.length);
});

test('the evening tithi change is real, distinct from sunrise observance', () => {
  const day = new Date(2026,9,18,20);
  assert.equal(getPanchang(day,lat,lng).tithi.num,8);
  assert.equal(getTithiAtSunrise(day,lat,lng).tithiNum,7);
  assert.equal(getTithiAtSunrise(addDays(day,1),lat,lng).tithiNum,8);
});

test('reversed ranges are empty; Holi follows resolved Holika', () => {
  assert.deepEqual(getFestivals(date(2,2),date(1,1),lat,lng),[]);
  const holika=all.find(o=>o.id==='holika'), holi=all.find(o=>o.id==='holi');
  assert.equal(holi.date.getTime(),addDays(holika.date,1).getTime());
});

test('solar timings stay on the selected civil day at midnight and evening', () => {
  const reference = getPanchang(new Date(2026,9,18,12), lat, lng).sun;
  for (const hour of [0,1,6,18,23]) {
    const actual = getPanchang(new Date(2026,9,18,hour), lat, lng).sun;
    assert.equal(actual.rise.getTime(),reference.rise.getTime());
    assert.equal(actual.set.getTime(),reference.set.getTime());
  }
});
