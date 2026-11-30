'use strict';
const assert = require('node:assert/strict');
const { SAMPLES, LINES, PATIENTS, translate, reminderLines, extract, state, lockSeconds, blockers, nextDose, spokenDose, SCRIPTS, dueSlot, chunks } = require('./public/app.js');

const brief = (i) => [i.name, i.strength, i.slots, i.food, i.days, state(i), i.flags];
const one = (text) => {
  const { items } = extract(text);
  assert.equal(items.length, 1, text);
  return items[0];
};

const SAMPLE = SAMPLES.en;
const sample = extract(SAMPLE);
assert.deepEqual(sample.unparsed, []);
assert.deepEqual(sample.items.map(brief), [
  ['Dolo', '650 mg', [1, 0, 0, 1], 'after', 5, 'ok', []],
  ['Azithral', '500 mg', [1, 0, 0, 0], 'after', 3, 'block', ['near']],
  ['Cetzine', '10 mg', [0, 0, 0, 1], 'after', 3, 'amber', ['lookalike']],
  ['Pan', '40 mg', [1, 0, 0, 0], 'before', 5, 'cancelled', ['cancelled']],
]);
assert.equal(sample.items[1].heard, 'Azithrel');

assert.deepEqual(brief(one('Doctor: Dolo 650 mg 1-0-1 after food for 5 days.')),
  ['Dolo', '650 mg', [1, 0, 0, 1], 'after', 5, 'ok', []]);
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
assert.deepEqual(one('Doctor: Dolo 650 one zero one khane se pehle one week.').slots, [1, 0, 0, 1]);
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

assert.deepEqual([nextDose([dolo], 9).slot, nextDose([dolo], 9).tomorrow], [3, false]);
assert.deepEqual([nextDose([dolo], 22).slot, nextDose([dolo], 22).tomorrow], [0, true]);
assert.equal(nextDose([], 9), null);
assert.match(spokenDose(nextDose([dolo], 22), 'hi'), /^आपकी अगली खुराक कल है। सुबह नाश्ते के बाद Dolo 650 mg की एक गोली/);

// Review regressions.
const rx = (middle) => `Doctor: Dolo 650 mg ${middle} after food for 5 days.`;
const blocked = (text) => {
  const item = one(text);
  assert.equal(state(item), 'block', text);
  return item;
};
// 1 time of day
for (const s of ['one tablet at night and one in the afternoon', 'morning one night one', 'morning except night']) assert.equal(blocked(rx(s)).slots, null, s);
for (const [s, slots] of [['morning and night', [1, 0, 0, 1]], ['morning and evening', [1, 0, 1, 0]], ['morning, afternoon and night', [1, 1, 0, 1]],
  ['one tablet at night', [0, 0, 0, 1]]]) assert.deepEqual(one(rx(s)).slots, slots, s);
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
assert.match(spokenDose(nextDose(due, 9), 'en'), /Dolo 650 mg.*Crocin 500 mg/);
for (const t of ['Dolo 650 one zero one after food five days', 'Dolo 650 one, zero, one after food five days']) {
  assert.notEqual(state(one(t)), 'ok', t);
}
// 7 and 12
const fs = require('node:fs');
const readme = fs.readFileSync(`${__dirname}/README.md`, 'utf8');
for (const label of ['ಈಗ ಯಾವ ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳಬೇಕು?', 'अभी कौन सी दवा लूँ?', 'What do I take now?', 'Confirm removal']) assert.ok(readme.includes(label), label);
assert.ok(fs.statSync(`${__dirname}/public/favicon.ico`).size > 0);

// Natural speech, native and romanised.
const AN = [0, 1, 0, 1], MN = [1, 0, 0, 1];
for (const [text, slots, food] of [
  ['after lunch and after dinner for 5 days', AN, 'after'],
  ['after lunch and dinner for five days', AN, 'after'],
  ['one tablet before breakfast for 5 days', [1, 0, 0, 0], 'before'],
  ['in the evening after food for 5 days', [0, 0, 1, 0], 'after'],
  ['beLigge mattu raatri oota aada mele aidu dina', MN, 'after'],
  ['belagge tindi modalu 5 dina', [1, 0, 0, 0], 'before'],
  ['madhyana oota aada mele ondu tablet 5 days', [0, 1, 0, 0], 'after'],
  ['sanje ootakke munche 5 dina', [0, 0, 1, 0], 'before'],
  ['ಬೆಳಿಗ್ಗೆ ಮತ್ತು ರಾತ್ರಿ ಊಟದ ನಂತರ ೫ ದಿನ', MN, 'after'],
  ['ಮಧ್ಯಾಹ್ನ ಊಟ ಆದ ಮೇಲೆ ಮತ್ತು ರಾತ್ರಿ ಊಟ ಆದ ಮೇಲೆ ಐದು ದಿನ ತಗೊಳ್ಳಿ', AN, 'after'],
  ['ಸಂಜೆ ಊಟಕ್ಕೆ ಮೊದಲು ಐದು ದಿನ', [0, 0, 1, 0], 'before'],
  ['subah aur shaam khane ke baad paanch din', [1, 0, 1, 0], 'after'],
  ['dopahar aur raat khane se pehle 5 din', AN, 'before'],
  ['सुबह और रात को खाने के बाद ५ दिन तक लें', MN, 'after'],
  ['दोपहर के खाने के बाद एक गोली पांच दिन', [0, 1, 0, 0], 'after'],
  ['शाम को खाने से पहले पाँच दिन', [0, 0, 1, 0], 'before'],
  ['lunch ke baad 5 din', [0, 1, 0, 0], 'after'],
]) {
  const i = one(`Doctor: Dolo 650 mg ${text}.`);
  assert.deepEqual([i.slots, i.food, i.days, state(i)], [slots, food, 5, 'ok'], `${text} ${i.flags}`);
}
for (const who of ['ಡಾಕ್ಟರ್', 'ವೈದ್ಯರು', 'डॉक्टर']) assert.deepEqual(one(`${who}: Dolo 650 mg ರಾತ್ರಿ ಊಟ ಆದ ಮೇಲೆ 5 ದಿನ.`).flags, [], who);
for (const who of ['Patient', 'ರೋಗಿ', 'मरीज़', 'मरीज़'.normalize('NFD')]) assert.deepEqual(extract(`${who}: Dolo 650 mg night after food 5 days.`).items, [], who);
// Must block: bare food, mixed timing, unread time words, counts, numbers, conditions, unknown native words.
for (const s of ['after food', 'after meals', 'oota aada mele', 'खाने के बाद', 'after breakfast and before dinner', 'ತಿಂಡಿ ಆದ ಮೇಲೆ ರಾತ್ರಿ ಊಟಕ್ಕೆ ಮೊದಲು',
  'नाश्ते के बाद रात के खाने से पहले', 'morning after lunch', 'ಸಂಜೆ ತಿಂಡಿಗೆ ಮೊದಲು', 'lunch time', 'night before sleeping', 'ರಾತ್ರಿ ಊಟ', 'eradu tablet raatri', 'do goli raat',
  'ಎರಡು ಮಾತ್ರೆ ರಾತ್ರಿ', 'दो गोली रात', 'ಅರ್ಧ ಮಾತ್ರೆ ರಾತ್ರಿ', 'आधी गोली रात', 'ಜ್ವರ ಇದ್ದರೆ ರಾತ್ರಿ', 'अगर बुखार हो तो रात', 'night ದಿನ ಬಿಟ್ಟು ದಿನ', 'रात हर दूसरे']) {
  assert.equal(state(one(`Doctor: Dolo 650 mg ${s} 5 days.`)), 'block', s);
}
assert.equal(state(one('Doctor: Dolo 650 mg night after food ಇಪ್ಪತ್ತು ದಿನ.')), 'block');
// Negation and cancellation, same sentence and later.
for (const s of ['raatri beda', 'raatri tagobedi', 'ರಾತ್ರಿ ತಗೋಬೇಡಿ', 'ರಾತ್ರಿ ಬೇಡ', 'night ನಿಲ್ಲಿಸಿ', 'raat ko mat lo', 'रात को मत लीजिए', 'रात बंद', 'रात नहीं', 'raatri illa', 'night nillisi']) {
  assert.notEqual(state(one(`Doctor: Dolo 650 mg ${s} 5 days.`)), 'ok', s);
}
for (const later of ['beda.', 'Adu beda.', 'ಬೇಡ.', 'ಅದನ್ನು ನಿಲ್ಲಿಸಿ.', 'nillisi.', 'ಇಲ್ಲ.', 'मत लीजिए।', 'नहीं, रहने दीजिए।', 'वो बंद कर दीजिए।', 'ಸಂಜೆ ಕೂಡ.', 'शाम को भी।', 'Skip lunch.']) {
  assert.notEqual(state(one(`Doctor: Dolo 650 mg night after food 5 days. ${later}`)), 'ok', later);
}
for (const s of ['डोलो 650 mg रात के खाने के बाद 5 दिन।', 'ಡೋಲೋ 650 mg ರಾತ್ರಿ ಊಟ ಆದ ಮೇಲೆ 5 ದಿನ.', 'ಡೋ\u200cಲೋ 650 mg night after food 5 days.']) {
  const i = one(`Doctor: ${s}`);
  assert.deepEqual([i.name, state(i), i.flags], ['Dolo', 'amber', ['script']], s);
}
for (const s of ['night after food paanch ya saat din', 'night after food paanch se saat din', 'night after food paanch saat din', 'night after food bees paanch din',
  'night after food dedh din', 'night after dinner 5 days then morning', 'raatri oota aada mele 5 dina matra', 'रात खाने के बाद पांच या सात दिन']) {
  assert.equal(state(one(`Doctor: Dolo 650 mg ${s}.`)), 'block', s);
}
assert.deepEqual(one('Doctor: Dolo 650 mg subah raat khane ke baad do din.').slots, [1, 0, 0, 1]);
for (const later of ['Tagobaradu.', 'togobedri.', 'ತಗೋಬಾರದು.', 'न लें।']) {
  assert.notEqual(state(one(`Doctor: Dolo 650 mg night after food 5 days. ${later}`)), 'ok', later);
}
// All samples teach the same thing.
for (const lang of ['kn', 'hi']) {
  const other = extract(SAMPLES[lang]);
  assert.deepEqual(other.unparsed, [], lang);
  assert.deepEqual(other.items.map(brief), sample.items.map(brief), lang);
}
assert.ok(!Object.values(SAMPLES).some((s) => /\d-\d-\d/.test(s)));
// Translation view.
assert.deepEqual(translate(SAMPLES.kn, 'hi').map((r) => r.text), LINES.map((l) => l.hi));
const free = translate('Doctor: Dolo 650 mg night after food 5 days.\nDoctor: Pan 40 mg morning 5 days. Stop that.\nDoctor: Take Amlong.\nPatient: Dolo 650 mg night?', 'kn').map((r) => r.text);
assert.match(free[0], /ರಾತ್ರಿ ಊಟ ಆದ ಮೇಲೆ Dolo 650 mg.*\[/);
assert.match(free[1], /^Pan: ರದ್ದು/);
assert.match(free[2], /^Amlong: ಪರಿಶೀಲನೆ/);
assert.match(free[3], /^Patient: Dolo 650 mg night\? \[/);
// Patient languages.
assert.deepEqual(PATIENTS.map((p) => p.lang), ['kn', 'hi', 'en']);
assert.match(spokenDose({ slot: 1, items: [{ ...dolo, slots: [0, 1, 0, 0] }] }, 'en'), /Take one Dolo 650 mg tablet after lunch/);
for (const lang of ['en', 'hi', 'kn']) assert.match(reminderLines([dolo], lang)[0], /Dolo 650 mg/);

// Block rather than guess: unread words, in this sentence or a later one, never leave a card ok or amber.
const dose = 'Doctor: Dolo 650 mg night after food 5 days';
for (const s of ['bandh karo', 'rok do', 'chhod do', 'nillisu', 'tagobekilla', "won't be needed", 'hold off', 'rehne do', 'bukhar ho to', 'jwara bandaga',
  'every other day', 'only on Sunday', 'next week', 'empty stomach', 'tds', 'prn', 'until better', 'couple', 'maybe',
  'review whether fever goes in 3 days', 'follow up and continue ten days', 'Zorvex morning']) {
  assert.ok(extract(`${dose} ${s}.`).items.every((i) => ['block', 'cancelled'].includes(state(i))), s);
}
for (const s of ['night 5 days khali pet', 'a couple of tablets at night after food 5 days', 'do raat khane ke baad 5 din']) {
  assert.equal(state(one(`Doctor: Dolo 650 mg ${s}.`)), 'block', s);
}
for (const later of ['Rehne do.', 'Strike that.', 'Ignore that.', "We won't give that.", 'Alternate days.', 'Every other day.', 'For a week.', 'Before meals.',
  'khali pet.', 'Take half.', 'Bukhar ho to lena.', 'Nillisbidi.', 'Adu kodalla.', 'Increase the dose.', 'Also Meftal.', 'I mean three days.', 'Do baar.',
  'उसे हटा दो।', 'Use Crocin instead.', 'Crocin 500 mg night after food 5 days replaces it.']) {
  assert.ok(['block', 'cancelled'].includes(state(extract(`${dose}. ${later}`).items[0])), later);
}
for (const later of ['Stop the first one.', 'पहली वाली बंद करो।', 'ಮೊದಲನೆಯದು ಬೇಡ.']) {
  const cards = extract(`${dose}. Crocin 500 mg morning after food 3 days. ${later}`).items;
  assert.ok(cards.every((i) => state(i) !== 'ok'), later);
}
for (const s of ['raat ko khane ke baad paanch din ke liye le lijiye', 'night after food 5 days, review after 3 days', 'raatri oota aada mele aidu dina tagoli']) {
  assert.equal(state(one(`Doctor: Dolo 650 mg ${s}.`)), 'ok', s);
}

for (const before of ["Don't take this.", 'If fever comes.', 'ಜ್ವರ ಇದ್ದರೆ.']) {
  assert.equal(state(one(`Doctor: ${before} Dolo 650 mg night after food 5 days.`)), 'block', before);
}

// Reminder slots.
assert.equal(dueSlot([dolo], 480).slot, 0);
assert.equal(dueSlot([dolo], 1260).items.length, 1);
assert.deepEqual([dueSlot([dolo], 479), dueSlot([dolo], 810), dueSlot([dolo], 480, new Set([0])), dueSlot([], 480)], [null, null, null, null]);
assert.equal(nextDose([dolo], 8).slot, 0);
// TTS chunking.
assert.deepEqual(chunks('Short.'), ['Short.']);
for (const text of [Array(40).fill(reminderLines([dolo], 'kn')[0]).join('\n'), 'a'.repeat(1500), 'word '.repeat(400).trim()]) {
  const parts = chunks(text);
  assert.ok(parts.length > 1 && parts.every((p) => p && p.length < 600));
  assert.equal(parts.join('').replace(/\s/g, ''), text.replace(/\s/g, ''));
}
// Read-aloud script, as dictated: no speaker labels, on separate lines or one line.
for (const lang of ['en', 'kn', 'hi']) {
  for (const text of [SCRIPTS[lang].join('\n'), SCRIPTS[lang].join(' '), SCRIPTS[lang].join(' ').replace(/।/g, '.')]) {
    const got = extract(text);
    assert.deepEqual(got.unparsed, [], text);
    assert.deepEqual(got.items.map((i) => [i.name, i.slots, i.food, i.days, state(i)]),
      // No speaker label is dictated, so the clean medicine is amber ("check"), not ok.
      sample.items.map((i, n) => [i.name, i.slots, i.food, i.days, n ? state(i) : 'amber']), text);
  }
}

console.log('All tests passed');
