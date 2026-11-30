'use strict';
const assert = require('node:assert/strict');
const { SAMPLE, extract, state, lockSeconds, blockers, nextDose, spokenDose } = require('./public/app.js');

const brief = (i) => [i.name, i.strength, i.slots, i.food, i.days, state(i), i.flags];
const one = (text) => {
  const { items } = extract(text);
  assert.equal(items.length, 1, text);
  return items[0];
};

const sample = extract(SAMPLE);
assert.deepEqual(sample.unparsed, []);
assert.deepEqual(sample.items.map(brief), [
  ['Dolo', '650 mg', [1, 0, 1], 'after', 5, 'ok', []],
  ['Azithral', '500 mg', [1, 0, 0], 'after', 3, 'block', ['near']],
  ['Cetzine', '10 mg', [0, 0, 1], 'after', 3, 'amber', ['lookalike']],
  ['Pan', '40 mg', [1, 0, 0], 'before', 5, 'cancelled', ['cancelled']],
]);
assert.equal(sample.items[1].heard, 'Azithrel');

assert.deepEqual(brief(one('Doctor: Dolo 650 mg 1-0-1 after food for 5 days.')),
  ['Dolo', '650 mg', [1, 0, 1], 'after', 5, 'ok', []]);
const near = one('Doctor: Dolu 650 1-0-1 after food 5 days.');
assert.deepEqual([near.name, near.heard, state(near), near.flags], ['Dolo', 'Dolu', 'block', ['near']]);
for (const text of ['Doctor: Tab Zorvex 20 mg 1-0-0 before food 7 days.', 'Doctor: Tab. Zorvex 20 mg 1-0-0 before food 7 days.']) {
  const unknown = one(text);
  assert.deepEqual([unknown.name, state(unknown), unknown.flags], ['Zorvex', 'block', ['unknown']]);
}
const differs = one('Doctor: Augmentin 375 mg 1-1-1 after food 5 days.');
assert.deepEqual([differs.strength, state(differs), differs.flags], ['375 mg', 'block', ['strength-differs']]);
const bare = one('Doctor: Take Amlong.');
assert.deepEqual([bare.slots, bare.days, state(bare)], [null, null, 'block']);
assert.equal(state(one('Doctor: Azithral 500 mg 1-0-1 5 days. No, not that one.')), 'cancelled');
assert.equal(one('Patient: I took Dolo 650 yesterday. Doctor: Cetzine 10 mg 0-0-1 after food 3 days.').name, 'Cetzine');
const [dolo, cetzine] = extract('Doctor: Dolo 650 1-0-1 after food. Cetzine 10 mg 0-0-1 for 3 days.').items;
assert.deepEqual([dolo.days, cetzine.food], [null, null]);
for (const dose of ['once a day', '1-1-1-1', 'half tablet', '1-0-1 half tablet', '1-0-1 or 1-1-1', '0-0-0']) {
  const item = one(`Doctor: Dolo 650 mg ${dose} after food 5 days.`);
  assert.deepEqual([item.slots, state(item)], [null, 'block'], dose);
}
assert.deepEqual(one('Doctor: Dolo 650 one zero one khane se pehle one week.').slots, [1, 0, 1]);
const unlabelled = one('Dolo 650 1-0-1 after food 5 days');
assert.deepEqual([state(unlabelled), unlabelled.flags], ['amber', ['speaker']]);
assert.deepEqual(extract('Doctor: Come after 2 hours.').unparsed, ['Come after 2 hours.']);
assert.equal(state(one('Doctor: Take 1-0-1 for 5 days.')), 'block');

assert.deepEqual([lockSeconds(1), lockSeconds(6)], [20, 30]);
const { items } = extract(SAMPLE);
assert.ok(blockers(items, 19).length);
assert.equal(blockers(items, 20).length, 3);
items[1].confirmed = items[1].opened = true;
items[2].opened = true;
items[3].removed = true;
assert.deepEqual(blockers(items, 20), []);
assert.deepEqual(blockers(items, 19), ['1 s']);
items[1].days = null;
assert.deepEqual(blockers(items, 20), ['1 to fix']);
assert.ok(blockers([], 99).length);

assert.deepEqual([nextDose([dolo], 9).slot, nextDose([dolo], 9).tomorrow], [2, false]);
assert.deepEqual([nextDose([dolo], 21).slot, nextDose([dolo], 21).tomorrow], [0, true]);
assert.equal(nextDose([], 9), null);
assert.match(spokenDose(nextDose([dolo], 21)), /^अगली खुराक कल सुबह को: Dolo 650 mg, 1 गोली/);

// Review regressions.
const rx = (middle) => `Doctor: Dolo 650 mg ${middle} after food for 5 days.`;
const blocked = (text) => {
  const item = one(text);
  assert.equal(state(item), 'block', text);
  return item;
};
// 1 time of day
for (const t of ['morning and night', 'morning and evening', 'morning, afternoon and night', 'afternoon and at night',
  'one tablet at night and one in the afternoon', 'morning one night one']) assert.equal(blocked(rx(t)).slots, null, t);
assert.deepEqual(one(rx('one tablet at night')).slots, [0, 0, 1]);
// 2 durations
for (const d of ['twenty one days', 'twenty five days', 'thirty five days', 'five or seven days', '5 or 7 days']) {
  assert.equal(blocked(`Doctor: Dolo 650 mg 1-0-1 after food for ${d}.`).days, null, d);
}
// 3 word strength
for (const n of ['Crocin two fifty', 'Augmentin three seventy five', 'Dolo two fifty']) {
  assert.equal(blocked(`Doctor: ${n} 1-0-1 after food for 5 days.`).strength, '', n);
}
// 4 tablet count
for (const t of ['two tablets', 'half tablet', '2 tab', 'do goli']) {
  assert.equal(blocked(rx(`${t} 1-0-1`)).slots, null, t);
  assert.equal(blocked(`Doctor: Take ${t} Dolo 650 mg 1-0-1 after food for 5 days.`).slots, null, t);
}
// 5 retractions and conditions
for (const t of ['Never take Dolo 650 mg 1-0-1 after food 5 days.', 'We are stopping Dolo 650 mg 1-0-1 after food 5 days.',
  'No Dolo 650 mg 1-0-1 after food 5 days.', 'Dolo 650 mg 1-0-1 after food 5 days if there is fever.',
  'Dolo 650 mg 1-0-1 after food 5 days when you have pain.', 'Dolo 650 mg 1-0-1 after food 5 days in case of fever.']) assert.notEqual(state(one(`Doctor: ${t}`)), 'ok', t);
for (const later of ['Actually, stop that.', 'Wait, no.', 'Actually no, not that one.', 'Leave that, not needed.',
  'I am cancelling that.', 'Never mind.', 'Only if fever.', 'SOS only.', 'Actually before food.', 'Sorry, 3 days.',
  'Actually make it 3 days.', 'Take two.', 'Make that three days.', 'Seven days.', 'Scratch that.', 'And in the evening.', 'That is wrong.', 'Hang on.']) assert.notEqual(state(one(`${rx('1-0-1')} ${later}`)), 'ok', later);
const swapped = extract(`${rx('1-0-1')} Not that one, take Crocin 500 mg 1-0-1 after food for 5 days.`).items;
assert.ok(swapped.every((i) => state(i) !== 'ok'));
const both = extract(`${rx('1-0-1')} Crocin 500 mg 1-0-1 after food 5 days. Cancel both.`).items;
assert.deepEqual(both.map(state), ['cancelled', 'cancelled']);
assert.equal(state(one(`${rx('1-0-1')} Drink warm water and rest. Come back if fever continues.`)), 'ok');
assert.ok(extract(`${rx('1-0-1')} Change it to Crocin.`).items.every((i) => state(i) !== 'ok'));
// 6 and 10 are UI behaviour, checked by the browser smoke run.
// 8, 9
assert.deepEqual(extract('Doctor: Take it along with warm water.').items, []);
assert.deepEqual(extract('Doctor: Also take Meftal.').unparsed, ['Also take Meftal.']);
// 11
const due = extract(`${rx('1-0-1')} Crocin 500 mg 1-0-1 after food 5 days.`).items;
assert.match(spokenDose(nextDose(due, 9)), /Dolo 650 mg.*Crocin 500 mg/);
for (const t of ['Dolo 650 one zero one after food five days', 'Dolo 650 one, zero, one after food five days']) {
  assert.notEqual(state(one(t)), 'ok', t);
}
// 7 and 12
const fs = require('node:fs');
const readme = fs.readFileSync(`${__dirname}/README.md`, 'utf8');
for (const label of ['अभी कौन सी दवा लूँ?', 'मेरी याद दिलाने वाली बातें', 'मुझे फ़ोन करें', 'Confirm removal']) assert.ok(readme.includes(label), label);
assert.ok(fs.statSync(`${__dirname}/public/favicon.ico`).size > 0);

console.log('All tests passed');
