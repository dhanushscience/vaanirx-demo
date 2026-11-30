'use strict';

const NOT_APPROVED = 'Not approved';
const MEDICINES = [
  ['Dolo', '650 mg', 'long white tablet', 'लंबी सफ़ेद गोली', 'ಉದ್ದ ಬಿಳಿ ಮಾತ್ರೆ', 'डोलो|ಡೋಲೋ|ಡೊಲೊ'],
  ['Crocin', '500 mg', 'round white tablet', 'गोल सफ़ेद गोली', 'ದುಂಡಗಿನ ಬಿಳಿ ಮಾತ್ರೆ', 'क्रोसिन|ಕ್ರೋಸಿನ್'],
  ['Azithral', '500 mg', 'oval white tablet', 'अंडाकार सफ़ेद गोली', 'ಅಂಡಾಕಾರದ ಬಿಳಿ ಮಾತ್ರೆ', 'एज़िथ्रल|अज़िथ्रल|एजिथ्रल|ಅಜಿಥ್ರಾಲ್|ಅಜಿತ್ರಾಲ್'],
  ['Pan', '40 mg', 'oval yellow tablet', 'अंडाकार पीली गोली', 'ಅಂಡಾಕಾರದ ಹಳದಿ ಮಾತ್ರೆ', 'पैन|पॅन|ಪ್ಯಾನ್'],
  ['Cetzine', '10 mg', 'small white round tablet, like a button', 'बटन जैसी छोटी गोल सफ़ेद गोली', 'ಗುಂಡಿಯಂತಹ ಸಣ್ಣ ದುಂಡು ಬಿಳಿ ಮಾತ್ರೆ', 'सेटज़ीन|सेटजीन|ಸೆಟ್ಜಿನ್', 'Cetanil'],
  ['Glycomet', '500 mg', 'large round white tablet', 'बड़ी गोल सफ़ेद गोली', 'ದೊಡ್ಡ ದುಂಡಗಿನ ಬಿಳಿ ಮಾತ್ರೆ', 'ग्लाइकोमेट|ಗ್ಲೈಕೊಮೆಟ್'],
  ['Amlong', '5 mg', 'small flat white tablet', 'छोटी चपटी सफ़ेद गोली', 'ಸಣ್ಣ ಚಪ್ಪಟೆ ಬಿಳಿ ಮಾತ್ರೆ', 'एमलोंग|अम्लोंग|ಆಮ್ಲಾಂಗ್'],
  ['Telma', '40 mg', 'long white tablet with a middle line', 'बीच में लकीर वाली लंबी सफ़ेद गोली', 'ಮಧ್ಯದಲ್ಲಿ ಗೆರೆ ಇರುವ ಉದ್ದ ಬಿಳಿ ಮಾತ್ರೆ', 'टेल्मा|ಟೆಲ್ಮಾ'],
  ['Augmentin', '625 mg', 'large long white tablet', 'बड़ी लंबी सफ़ेद गोली', 'ದೊಡ್ಡ ಉದ್ದ ಬಿಳಿ ಮಾತ್ರೆ', 'ऑगमेंटिन|ಆಗ್ಮೆಂಟಿನ್'],
  ['Cetanil', '10 mg', 'small round pink tablet', 'छोटी गोल गुलाबी गोली', 'ಸಣ್ಣ ದುಂಡು ಗುಲಾಬಿ ಮಾತ್ರೆ', 'सेटानिल|ಸೆಟಾನಿಲ್', 'Cetzine'],
].map(([name, strength, en, hi, kn, native, confusable]) => ({ name, strength, look: { en, hi, kn }, native, confusable }));
const PATIENTS = [
  { name: 'ಲಕ್ಷ್ಮಿ ಗೌಡ', en: 'Lakshmi Gowda', phone: '00000 00001', lang: 'kn', language: 'Kannada' },
  { name: 'सुनीता देवी', en: 'Sunita Devi', phone: '00000 00002', lang: 'hi', language: 'Hindi' },
  { name: 'John Mathew', en: 'John Mathew', phone: '00000 00003', lang: 'en', language: 'English' },
];
// One consultation, line-aligned: each column is a sample and also the hand-written translation of the others.
const LINES = [
  { en: 'Doctor: Hello, please sit down. What is troubling you today?',
    kn: 'ಡಾಕ್ಟರ್: ನಮಸ್ಕಾರ, ಕುಳಿತುಕೊಳ್ಳಿ. ಇವತ್ತು ಏನು ತೊಂದರೆ?',
    hi: 'डॉक्टर: नमस्ते, बैठिए। आज क्या तकलीफ़ है?' },
  { en: 'Patient: I have had fever and cough, doctor. I took Crocin yesterday.',
    kn: 'ರೋಗಿ: ಡಾಕ್ಟ್ರೇ, ಜ್ವರ ಮತ್ತು ಕೆಮ್ಮು ಇದೆ. ನಿನ್ನೆ Crocin ತಗೊಂಡೆ.',
    hi: 'मरीज़: डॉक्टर साहब, बुखार और खांसी है। कल Crocin ली थी।' },
  { en: 'Doctor: Take Dolo 650 mg after breakfast and after dinner for five days.',
    kn: 'ಡಾಕ್ಟರ್: Dolo 650 mg ಬೆಳಿಗ್ಗೆ ತಿಂಡಿ ಆದ ಮೇಲೆ ಮತ್ತು ರಾತ್ರಿ ಊಟ ಆದ ಮೇಲೆ ಐದು ದಿನ ತಗೊಳ್ಳಿ.',
    hi: 'डॉक्टर: Dolo 650 mg सुबह नाश्ते के बाद और रात के खाने के बाद पांच दिन तक लीजिए।' },
  { en: 'Doctor: Azithrel 500 mg, one tablet in the morning after food for three days.',
    kn: 'ಡಾಕ್ಟರ್: Azithrel 500 mg ಬೆಳಿಗ್ಗೆ ಊಟ ಆದ ಮೇಲೆ ಒಂದು ಮಾತ್ರೆ, ಮೂರು ದಿನ.',
    hi: 'डॉक्टर: Azithrel 500 mg सुबह खाने के बाद एक गोली, तीन दिन।' },
  { en: 'Doctor: Cetzine 10 mg at night after food for three days.',
    kn: 'ಡಾಕ್ಟರ್: Cetzine 10 mg ರಾತ್ರಿ ಊಟ ಆದ ಮೇಲೆ ಮೂರು ದಿನ.',
    hi: 'डॉक्टर: Cetzine 10 mg रात को खाने के बाद तीन दिन।' },
  { en: 'Patient: Should I take something for acidity also?',
    kn: 'ರೋಗಿ: ಅಸಿಡಿಟಿಗೆ ಏನಾದರೂ ಬೇಕಾ?',
    hi: 'मरीज़: क्या एसिडिटी के लिए भी कुछ लेना है?' },
  { en: 'Doctor: Pan 40 mg before breakfast for five days. No, not that one.',
    kn: 'ಡಾಕ್ಟರ್: Pan 40 mg ಬೆಳಿಗ್ಗೆ ತಿಂಡಿಗೆ ಮೊದಲು ಐದು ದಿನ. ಬೇಡ, ಅದು ಬೇಡ.',
    hi: 'डॉक्टर: Pan 40 mg सुबह नाश्ते से पहले पांच दिन। नहीं, वो मत लीजिए।' },
  { en: 'Doctor: Drink warm water and rest well.',
    kn: 'ಡಾಕ್ಟರ್: ಬಿಸಿ ನೀರು ಕುಡಿಯಿರಿ, ಚೆನ್ನಾಗಿ ವಿಶ್ರಾಂತಿ ಮಾಡಿ.',
    hi: 'डॉक्टर: गरम पानी पीजिए और अच्छे से आराम कीजिए।' },
  { en: 'Patient: Okay doctor, thank you.',
    kn: 'ರೋಗಿ: ಸರಿ ಡಾಕ್ಟ್ರೇ, ಧನ್ಯವಾದ.',
    hi: 'मरीज़: ठीक है डॉक्टर साहब, धन्यवाद।' },
];
const SAMPLES = Object.fromEntries(['en', 'kn', 'hi'].map((l) => [l, LINES.map((line) => line[l]).join('\n')]));

// Read-aloud script: the doctor's medicine lines only (clean, near-miss, look-alike, cancelled).
const SCRIPTS = Object.fromEntries(['en', 'kn', 'hi'].map((l) => [l, [2, 3, 4, 6].map((i) => LINES[i][l].replace(/^[^:]+:\s*/, ''))]));

const BLOCK_FLAGS = ['near', 'unknown', 'strength-differs', 'conflict', 'unsupported', 'suffix', 'duplicate', 'restored', 'later'];
const AMBER_FLAGS = ['script', 'lookalike', 'strength-list', 'food-missing', 'twice', 'speaker'];

const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const toNumber = (word) => (NUMBERS.includes(word) ? NUMBERS.indexOf(word) : Number(word));
const NUM = `(?:\\d+|${NUMBERS.slice(1).join('|')})`;
const DIGIT = '([0-2]|zero|one|two)';
const TRIPLE = new RegExp(`(?<![\\w.-])${DIGIT}(?:\\s*-\\s*|\\s+)${DIGIT}(?:\\s*-\\s*|\\s+)${DIGIT}(?![\\w-]|\\.\\d)`, 'g');
const PHRASES = [
  [/\btwice(?: a day| daily)?\b|\bdo baar\b/g, [1, 0, 0, 1]],
  [/\b(?:three times|thrice)(?: a day| daily)?\b/g, [1, 1, 0, 1]],
  [/\bonce a day\b|\bonce daily\b/g, null],
];
const TIMES = ['morning', 'afternoon', 'evening', 'night'];
const MEALS = { breakfast: 0, lunch: 1, dinner: 3 };
const TIME_WORD = /\b(morning|afternoon|evening|night)\b/g;
const FOOD = /\b(after|before)\s+(?:(?:the|your|having)\s+)?(food|meals?|eating|breakfast|lunch|dinner)\b((?:\s*(?:,|and|&)\s*(?:breakfast|lunch|dinner)\b)*)/g;
const UNSUPPORTED = /\bhalf\b|\bquarter\b|[½¼]|\d\s*\/\s*\d|\d(\s*-\s*\d){3,}|\b0\s*-\s*0\s*-\s*0\b|\bweekly\b|\bonce a week\b|\balternate day|\bevery\s+\w+\s+hours?\b|\bfour times\b|\bsos\b|\bif needed\b|\bwhen required\b|\bas needed\b|\b(if|when|unless|agar|double|in case|except|without|skip|then)\b|\bsyrup\b|\bml\b|\d\s*ml\b/;
// Only the bare follow-up phrase is dropped; any other word between it and the number stays and blocks.
const FOLLOW_UP = new RegExp(`\\b(come back|review|follow[ -]?up)\\s+(?:(?:after|in)\\s+)?${NUM}\\s*(days?|din|weeks?)\\b`, 'g');
const DURATION = new RegExp(`(?<![\\w.])(${NUM})\\s*-?\\s*(days?|din|weeks?)\\b`, 'g');
const BIG = 'eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|sau|pachaas|hazaar';
const WORD = `(?:${BIG}|${NUMBERS.join('|')})`;
// Compound or alternative durations ("twenty one days", "five or seven days") are never read as one number.
const BAD_DURATION = new RegExp(`\\b(?:(?:${BIG})(?:[\\s-]+(?:and\\s+)?${WORD})*|(?:\\d+|${WORD})(?:\\s*-\\s*|\\s+(?:or|to)\\s+)(?:\\d+|${WORD})|${WORD}\\s+(?:\\d+|${WORD}))\\s*-?\\s*(?:days?|din|weeks?)\\b`, 'g');
const BIG_NUMBER = new RegExp(`\\b(?:${BIG})\\b`);
const SPARE_NUMBER = new RegExp(`\\b(?:${WORD})\\b`);
const LEADING_NUMBER = new RegExp(`^[\\s,:-]*(?:${WORD})\\b`);
const PREFIX_NUMBER = new RegExp(`\\b(?:${BIG}|${NUMBERS.filter((n) => n !== 'one').join('|')})\\b`);
const ONE_TABLET = /\bone\s+(?:tablet|tab|goli|capsule|cap)\b/g;
// The demo supports exactly one tablet per dose.
const TABLET_COUNT = /(?<![\d.])\b(?:two|three|four|five|six|seven|eight|nine|ten|half|do|teen|char|aadhi|[02-9]|1\d|\d*\.\d+)\s*-?\s*(?:tablets?|tabs?|goli(?:yan)?|capsules?|caps?|pills?)\b/;
const TIME_OF_DAY = /\b(?:mornings?|afternoons?|evenings?|nights?|noon|midnight|tonight|bedtime|breakfast|lunch|dinner)\b|_/;
// A later sentence with no medicine that takes back (CANCELS) or changes (CHANGES) what was said before.
const CANCELS = /\b(?:stop\w*|cancel\w*|discontinu\w*|not that|never ?mind|not needed|no need|leave (?:that|it)|band karo|mat lo)\b|^\W*(?:no|don'?t)\b(?!.*\b(?:food|water|drink|eat|oil)\b)/;
const CHANGES = /\b(?:actually|wait|sorry|instead|make it|change|correction|only|except|without|if|when|unless|agar|sos|as needed|before food|after food|khane|not|no|don'?t|never|nahi|mat|avoid|allerg\w*|leave|skip|forget|hold|remove|scratch|twice|thrice|double|enough|wrong|hang on|in case)\b|^\W*(?:(?:take|make|give)\s+(?:it\s+|that\s+)?)?(?:\d+|two|three|four|five|six|seven|eight|nine|ten)\b/;
const TAKES_BACK = /\b(?:not that|no,|actually|wait|sorry|instead|(?:stop|cancel|leave) (?:that|it|this|both|all)|never ?mind|change|replace|switch)/;
const NEGATED_FOOD = /\b(not|no|don'?t|never)\b[^,]{0,12}?\b(after|before) (food|meals?|breakfast|lunch|dinner)|\b(after|before) (food|meals?|breakfast|lunch|dinner)\s+not\b/;
const CANCEL = /\b(stop\w*|cancel\w*|discontinu\w*|don'?t|do not|not|no|never|avoid|allergic|band karo|mat lo|nahi)\b/;
const STOPWORDS = new Set(('after before for of daily once twice at in khane take give the a an and then also it is this that one two three '
  + 'four five six seven eight nine ten zero food days day din week weeks tab tablet tablets cap capsule syrup inj ke baad se pehle '
  + 'do baar times morning afternoon evening night along only mg mcg g ml with to be breakfast lunch dinner meal meals twice thrice daily tablet tablets not stop that if when').split(' '));

const normalise = (text) => text.toLowerCase().replace(/[’‘]/g, "'").replace(/[–—]/g, '-');
// NFC and no zero-width joiners: dictation tools differ on both.
const clean = (text) => String(text).normalize('NFC').replace(/[\u200b-\u200d\ufeff]/g, '');
// \b does not work for Devanagari or Kannada.
const word = (pattern) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${clean(pattern)})(?![\\p{L}\\p{M}])`, 'giu');
const NUMBER_WORDS = [['ಒಂದು', 'एक', 'ondu|ek'], ['ಎರಡು', 'दो', 'eradu|do'], ['ಮೂರು', 'तीन', 'mooru|muru|teen'],
  ['ನಾಲ್ಕು', 'चार', 'naa?lku|chaa?r'], ['ಐದು', 'पांच|पाँच', 'aidu|paa?nch'], ['ಆರು', 'छह|छः', 'aaru|chhe|chhah'], ['ಏಳು', 'सात', 'elu|saat'],
  ['ಎಂಟು', 'आठ', 'entu|aath'], ['ಒಂಬತ್ತು', 'नौ', 'ombattu|nau'], ['ಹತ್ತು', 'दस', 'hattu|das']];
// Spoken Kannada, Hindi and romanised forms become the English words the rules read. Order matters.
const LEXICON = [
  ['ಊಟವಾದ ಮೇಲೆ|oota ?vada mele', 'food _after'],
  ['ಆದ ?ಮೇಲೆ|ಆದ ?ನಂತರ|ನಂತರ|ಮೇಲೆ|aa?da mele|aa?da nantara|nantara|mele|के बाद|ke baad|बाद|baad', '_after'],
  ['ಮೊದಲು|ಮುಂಚೆ|modalu|modh?lu|munche|से पहले|के पहले|se pehle|se pahle|ke pehle|पहले|pehle', '_before'],
  ['ತಿಂಡಿ(?:ಯ|ಗೆ)?|ನಾಶ್ತಾ|ಬ್ರೇಕ್ಫಾಸ್ಟ್(?:ಗೆ)?|tindi(?:ya|ge)?|नाश्ता|नाश्ते|naa?shta|naa?shte|ब्रेकफास्ट', 'breakfast'],
  ['ಲಂಚ್|लंच', 'lunch'], ['ಡಿನ್ನರ್|डिनर', 'dinner'],
  // Plain oota or khana is "food": it names no meal, so it never sets a time by itself.
  ['खाना खाने|khana khane|ಊಟ(?:ದ|ಕ್ಕೆ)?|ಆಹಾರ(?:ದ)?|oota(?:da|kke)?|खाना|खाने|भोजन|khaa?na|khaa?ne', 'food'],
  ['ಬೆಳಿಗ್ಗೆ|ಬೆಳಗ್ಗೆ|ಬೆಳಗಿನ|ಮಾರ್ನಿಂಗ್|beligge|belagge|belagina|bellige|सुबह|सवेरे|subah|subha|savere', 'morning'],
  ['ಮಧ್ಯಾಹ್ನ(?:ದ|ಕ್ಕೆ)?|madhyaa?h?na(?:da)?|madhyaana|दोपहर|dopah[ae]r|dopeher', 'afternoon'],
  ['ಸಂಜೆ(?:ಗೆ|ಯ)?|sanje(?:ge)?|शाम|shaa?m', 'evening'],
  ['ರಾತ್ರಿ(?:ಗೆ|ಯ)?|ನೈಟ್|raa?th?ri(?:ge)?|रात|raa?t', 'night'],
  ['[\\p{L}\\p{M}]*ಬೇಡಿ?|[a-z]*bed(?:a|i|ri)|[a-z]*(?:baa?radu|bardu|koodadu|kudadu)|[\\p{L}\\p{M}]*(?:ಬಾರದು|ಕೂಡದು)|ನಿಲ್ಲಿಸಿ(?:ಬಿಡಿ)?|ನಿಲ್ಸಿ|nill?isi|nilsi|मत|बंद|band|रोकिए|रोकें|ಕ್ಯಾನ್ಸಲ್|कैंसल', 'stop'],
  ['ಇಲ್ಲ|illa|नहीं|नही|ना|न|nahin?|mat', 'not'],
  ['ಇದ್ದರೆ|ಇದ್ರೆ|ಬಂದರೆ|ಬಂದ್ರೆ|ಆದರೆ|iddare|idre|bandare|bandre|अगर|यदि|agar', 'if'],
  ['जब|jab', 'when'], ['ಬದಲು|badalu|बदले|badle', 'instead'], ['ಅದು|ಅದನ್ನು|वो|वह|उसे', 'that'],
  ['ಪ್ರತಿದಿನ|ಪ್ರತಿ ದಿನ|रोज़ाना|रोज़|हर दिन', 'daily'],
  ['ದಿನ(?:ಗಳು|ಗಳ|ಗಳವರೆಗೆ|ದವರೆಗೆ)?|ದಿವಸ|dina(?:galu|gala)?|दिनों|दिन|din', 'days'],
  ['ವಾರ|vaara|हफ़्ते|हफ्ते|hafte', 'weeks'],
  ['ಮಾತ್ರೆ(?:ಗಳು|ಗಳನ್ನು|ಯನ್ನು)?|ಟ್ಯಾಬ್ಲೆಟ್|maa?th?re|गोलियाँ|गोलियां|गोली|टैबलेट|goliyan|goli', 'tablet'],
  ['ಎಂಜಿ|एमजी|मिलीग्राम', 'mg'], ['ಮತ್ತು|ಹಾಗೂ|mattu|और|aur', 'and'],
  ['ನೂರು|ಐವತ್ತು|सौ|पचास', 'hundred'], ['ಅರ್ಧ|ardha|आधी|आधा|aadhi', 'half'],
  // Bigger, fractional, alternative or "only" wording is never read; it must block.
  ['gyarah|barah|terah|chaudah|pandrah|solah|satrah|atharah|bees|pachees|tees|chalis|pachas|hannondu|hanneradu|hadinaidu|ippattu|muvattu|nalvattu|aivattu|nooru', 'twenty'],
  ['dedh|dhai|sawa|ondoovare', 'half'], ['या|ಅಥವಾ|athh?ava|ya', 'or'], ['से|se', 'to'],
  ['ಮಾತ್ರ|matra|maatra|सिर्फ|sirf|केवल', 'if'], ['फिर|phir|ಆಮೇಲೆ|aamele', 'then'],
  // "do" is also an English word, so it counts only before a number or unit.
  ...NUMBER_WORDS.flatMap(([kn, hi, roman], i) => [[`${kn}|${hi}`, NUMBERS[i + 1]],
    [i === 1 ? 'eradu|do(?= (?:days|weeks|tablet|or|to|teen|three))' : roman, NUMBERS[i + 1]]]),
  // Native-script filler only. Any other word left in a medicine sentence blocks it (see FILLER).
  ['ತೆಗೆದುಕೊಳ್ಳಿ|ತಗೊಳ್ಳಿ|ತೊಗೊಳ್ಳಿ|ತಗೋಳಿ|ಸೇವಿಸಿ|ಅನ್ನು|ನಿಮಗೆ|लीजिए|लीजिये|लें|लेना|लेनी|खाइए|तक|के लिए|के|का|को|में|है|आपको', ' '],
].map(([pattern, to]) => [word(pattern), to]);
const NATIVE_NAMES = MEDICINES.map((m) => [word(m.native), m.name]);
const POSTPOSED = /\b((?:(?:breakfast|lunch|dinner)\s*(?:and|,)\s*)*(?:breakfast|lunch|dinner|food))\s+_(after|before)\b/gi;
// "night food" is dinner, but not in "morning and night food".
const TIMED_FOOD = /(?<!\b(?:morning|afternoon|evening|night)\s*(?:and|,)?\s*)\b(morning|afternoon|night) food\b/gi;

function canonical(sentence) {
  let text = sentence.replace(/[०-९೦-೯]/g, (d) => d.charCodeAt(0) - (d < '\u0c00' ? 0x966 : 0xce6));
  // "~" marks a name heard in native script.
  for (const [pattern, name] of NATIVE_NAMES) text = text.replace(pattern, `${name}~`);
  for (const [pattern, to] of LEXICON) text = text.replace(pattern, to);
  return text.replace(/\s+/g, ' ')
    .replace(TIMED_FOOD, (_, time) => ({ morning: 'breakfast', afternoon: 'lunch', night: 'dinner' })[time.toLowerCase()])
    .replace(POSTPOSED, '$2 $1').trim();
}
// Allow-list: any other word left in a medicine sentence may change its meaning, so it blocks.
// Never add "do" (Hindi "two"), conditions, negations or frequency words.
const FILLER = new Set(('a an the and also please ok okay so now hello doctor i am will you your it is start take taking give giving write '
  + 'of for to in at with warm water daily one tab tablet tablets cap capsule capsules syrup inj '
  + 'tagoli tagolli thagoli togoli tagobeku kodi lo lena lijiye lijiyega khaiye dijiye le liye ko ka ke ki tak mein me hai').split(' '));
const unknownWords = (text) => (text.match(/[\p{L}\p{M}']+/gu) || []).some((w) => !FILLER.has(w));
// A later doctor sentence leaves earlier cards alone only if it is made entirely of these phrases.
const BENIGN = [
  'drink (?:(?:plenty|lots) of )?(?:(?:warm|hot) )?water', '(?:take )?rest(?: well)?', 'come back if (?:the )?fever continues',
  '(?:come back|review|follow[ -]?up) (?:after|in) \\w+ (?:days?|weeks?)', 'thank you', 'thanks', 'okay', 'ok', 'bye', 'get well soon', 'and', 'doctor',
  'ಬಿಸಿ ನೀರು ಕುಡಿಯಿರಿ', 'ಚೆನ್ನಾಗಿ ವಿಶ್ರಾಂತಿ ಮಾಡಿ', 'ಧನ್ಯವಾದ', 'ಸರಿ',
  'गरम पानी पीजिए', 'अच्छे से आराम कीजिए', 'और', 'धन्यवाद', 'ठीक है',
].map((p) => word(p));
const benign = (sentence) => !/[\p{L}\d]/u.test(BENIGN.reduce((rest, p) => rest.replace(p, ' '), clean(sentence)));
// "Stop the first one": which card is meant is unknown, so every earlier card is marked.
const OTHER_CARD = /\b(?:first|second|third|other|previous|earlier|above|pehl[ia]\w*|d[ou]+sr\w*|modalane\w*|eradane\w*)\b|पहली|पहला|पहले वाल|दूसर|ಮೊದಲನೆ|ಮೊದಲನೇ|ಎರಡನೆ|ಎರಡನೇ/i;
const findMedicine = (name) =>MEDICINES.find((m) => m.name.toLowerCase() === name.toLowerCase());

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

function matchName(word) {
  const exact = findMedicine(word);
  if (exact) return { med: exact, near: false };
  const scored = MEDICINES.filter((m) => m.name.length >= 4)
    .map((med) => ({ med, near: true, d: distance(word.toLowerCase(), med.name.toLowerCase()) }))
    .filter((c) => c.d <= (c.med.name.length >= 7 ? 2 : 1))
    .sort((x, y) => x.d - y.d);
  return scored[0] || null;
}

function mentions(sentence) {
  const found = [];
  for (const m of sentence.matchAll(/[A-Za-z]+/g)) {
    const match = STOPWORDS.has(m[0].toLowerCase()) ? null : matchName(m[0]);
    if (match) found.push({ ...match, word: m[0], start: m.index });
  }
  for (const m of sentence.matchAll(/\b(?:tab|tablet|cap|capsule|syrup|inj)\b\.?\s+([A-Za-z]+)/gi)) {
    const start = m.index + m[0].length - m[1].length;
    if (!STOPWORDS.has(m[1].toLowerCase()) && !found.some((f) => f.start === start)) {
      found.push({ med: null, word: m[1], start });
    }
  }
  return found.sort((x, y) => x.start - y.start);
}

// Parses one medicine's segment; anything not understood becomes a flag, never a guess.
function parseSegment(segment, mention, prefix) {
  const flags = new Set();
  const med = mention.med;
  let text = normalise(segment).replace(FOLLOW_UP, ' ');
  const before = normalise(prefix).replace(FOLLOW_UP, ' ');
  if (UNSUPPORTED.test(text) || UNSUPPORTED.test(before) || /\d/.test(before)) flags.add('unsupported');

  let heard = mention.word;
  if (mention.word) {
    text = text.slice(mention.word.length);
    const suffix = med && text.match(/^[\s-]*(h|am|m|plus|d)\b/);
    if (suffix) {
      flags.add('suffix');
      heard += ` ${suffix[1].toUpperCase()}`;
      text = text.slice(suffix[0].length);
    }
  }

  if (mention.native) flags.add('script');
  if (/(?!\p{Script=Latin})\p{L}/u.test(text + before)) flags.add('unsupported');

  const doses = [];
  text = text.replace(TRIPLE, (_, ...parts) => {
    const [m, a, n] = parts.slice(0, 3).map(toNumber);
    if (m || a || n) doses.push([m, a, 0, n]);
    else flags.add('unsupported');
    return ' ';
  });
  for (const [pattern, slots] of PHRASES) {
    text = text.replace(pattern, () => {
      if (slots) doses.push(slots);
      if (slots && pattern === PHRASES[0][0]) flags.add('twice');
      return ' ';
    });
  }

  const timings = new Set();
  const meals = new Set();
  const negatedFood = NEGATED_FOOD.test(text);
  text = text.replace(FOOD, (_, timing, first, more) => {
    timings.add(timing);
    for (const meal of `${first} ${more}`.match(/breakfast|lunch|dinner/g) || []) meals.add(MEALS[meal]);
    return ' ';
  });
  const times = new Set();
  text = text.replace(TIME_WORD, (_, time) => {
    times.add(TIMES.indexOf(time));
    return ' ';
  });
  let food = timings.size === 1 ? [...timings][0] : null;
  if (timings.size > 1 || negatedFood) {
    food = null;
    flags.add('conflict');
  } else if (!food) flags.add('food-missing');
  const spoken = new Set([...times, ...meals]);
  // "morning after lunch": neither list explains the other, so they are not merged.
  if (spoken.size > Math.max(times.size, meals.size)) flags.add('unsupported');
  if (spoken.size) doses.push(TIMES.map((_, i) => (spoken.has(i) ? 1 : 0)));

  // Any time, meal or before/after word left over means the schedule was not fully read.
  if (TIME_OF_DAY.test(text) || TIME_OF_DAY.test(before) || /\b(after|before)\b/.test(text + before)) flags.add('unsupported');
  text = text.replace(ONE_TABLET, ' ');

  const durations = [];
  let badDuration = false;
  text = text.replace(BAD_DURATION, () => {
    badDuration = true;
    flags.add('unsupported');
    return ' ';
  });
  text = text.replace(DURATION, (_, n, unit) => {
    durations.push(toNumber(n) * (unit.startsWith('week') ? 7 : 1));
    return ' ';
  });

  let strength = '';
  const strengths = [];
  const readStrength = (_, value, unit) => {
    strengths.push({ value: Number(value), unit });
    return ' ';
  };
  text = text.replace(/^[\s,:-]*(\d+(?:\.\d+)?)(?![\d.]*\d)\s*(mcg\b|mg\b|g\b)?/, readStrength);
  text = text.replace(/(?<![\d.])(\d+(?:\.\d+)?)\s*(mcg|mg|g)\b/g, readStrength);
  const spare = text;
  const wordStrength = BIG_NUMBER.test(spare) || LEADING_NUMBER.test(spare);
  if (wordStrength || SPARE_NUMBER.test(spare) || PREFIX_NUMBER.test(before)) flags.add('unsupported');
  const listed = med ? med.strength.split(' ') : null;
  if (wordStrength) {
    strength = ''; // never replace a spoken strength with the listed one
  } else if (strengths.length) {
    const { value, unit } = strengths[0];
    const shownUnit = unit || (listed ? listed[1] : '');
    strength = `${value} ${shownUnit}`.trim();
    if (listed && (value !== Number(listed[0]) || shownUnit !== listed[1])) flags.add('strength-differs');
    if (strengths.some((s) => s.value !== value || (s.unit || shownUnit) !== shownUnit)) flags.add('conflict');
  } else if (med) {
    strength = med.strength;
    flags.add('strength-list');
  }

  if (/\d/.test(text)) flags.add('unsupported');
  const unread = unknownWords(text) || unknownWords(before);
  if (unread) flags.add('unsupported');
  const differentDose = new Set(doses.map(String)).size > 1;
  const differentDays = new Set(durations).size > 1;
  if (differentDose || differentDays || /\b(sorry|instead|make it)\b/.test(text)) flags.add('conflict');
  let days = durations.length && !differentDays && !badDuration ? durations[0] : null;
  if (days !== null && (days < 1 || days > 365)) {
    days = null;
    flags.add('unsupported');
  }
  const unclear = flags.has('unsupported') || differentDose || differentDays
    || new Set(strengths.map((s) => s.value)).size > 1 || /\b(sorry|instead|make it)\b/.test(text);
  const slots = !unclear && doses.length ? doses[0] : null;

  if (!med) flags.add('unknown');
  if (med && mention.near) flags.add('near');
  if (med && !mention.near && med.confusable) flags.add('lookalike');
  return { heard, name: med ? med.name : mention.word || 'unknown', strength, slots, food, days, flags: [...flags], unread };
}

// Marks earlier cards when a later sentence takes them back or changes them.
function amend(items, sentence, lower) {
  const unsure = items.length > 1 && OTHER_CARD.test(sentence);
  const flag = !unsure && CANCELS.test(lower) ? 'cancelled' : 'later';
  for (const item of unsure || /\b(?:both|all|everything)\b/.test(lower) ? items : items.slice(-1)) {
    if (!item.flags.includes(flag)) item.flags.push(flag);
    item.source += ` ${sentence}`;
    item.quotes.push(sentence);
  }
}

const DOCTOR_WORDS = 'doctor|ಡಾಕ್ಟರ್|ವೈದ್ಯರು|डॉक्टर|डाक्टर';
const SPEAKER = new RegExp(`(?<![\\p{L}\\p{M}])(${clean(`${DOCTOR_WORDS}|patient|ರೋಗಿ|ಪೇಷಂಟ್|मरीज़|मरीज|रोगी|पेशेंट`)})\\s*[:：]`, 'iu');
const DOCTOR = word(DOCTOR_WORDS);

function extract(text) {
  const items = [];
  const unparsed = [];
  const parts = clean(text).split(SPEAKER);
  const chunks = [{ text: parts[0], speaker: true }];
  for (let i = 1; i < parts.length; i += 2) {
    if (parts[i].search(DOCTOR) === 0) chunks.push({ text: parts[i + 1], speaker: false });
  }
  for (const chunk of chunks) {
    const sentences = chunk.text
      .replace(/[;!?।]|(?<!\b(?:tab|cap|inj))\.(?!\d)|(?<!\d|\btab|\bcap|\binj)\./gi, '$&\n')
      .split('\n').map((s) => s.trim()).filter(Boolean);
    // A negation or condition just before a medicine sentence may govern it.
    let leadIn = null;
    for (const sentence of sentences) {
      const read = canonical(sentence);
      const lower = normalise(read);
      let found = mentions(read);
      const governing = leadIn;
      leadIn = !found.length && /\b(?:stop|don'?t|do not|never|avoid|if|when|unless|agar|in case)\b/.test(lower) ? sentence : null;
      if (!found.length) {
        const followUp = /\b(?:come back|review|follow[ -]?up)\b/.test(lower);
        if (items.length && (CANCELS.test(lower) || (!followUp && [CHANGES, TABLET_COUNT, TIME_OF_DAY].some((p) => p.test(lower))))) {
          amend(items, sentence, lower);
          continue;
        }
        const dosed = [TRIPLE, ...PHRASES.map((p) => p[0])].some((p) => lower.search(p) >= 0) || /\d(-\d){2,}/.test(lower)
          || (TIME_OF_DAY.test(lower) && /\b(days?|weeks?|tablets?)\b/.test(lower));
        // Block rather than guess: an unrecognised later sentence may change what was said.
        if (items.length && !benign(sentence)) amend(items, sentence, lower);
        if (!dosed) {
          if (/\d|\b(take|also|tab|tablets?|cap|capsules?|syrup)\b/.test(lower) || SPARE_NUMBER.test(lower)) unparsed.push(sentence);
          continue;
        }
        const first = (read.match(/[A-Za-z]+/g) || []).find((w) => !STOPWORDS.has(w.toLowerCase()));
        found = [{ med: null, word: first || '', start: 0 }];
      }
      const lead = normalise(read.slice(0, found[0].start));
      const earlier = items.length;
      if (TAKES_BACK.test(lead)) amend(items, sentence, lead);
      const cancelled = CANCEL.test(lower) || NEGATED_FOOD.test(lower);
      found.forEach((mention, i) => {
        // A medicine-less dose sentence is parsed whole; its first word may not be at position 0.
        const wholeSentence = !mention.med && mention.start === 0 && !lower.startsWith(mention.word.toLowerCase());
        const segment = read.slice(mention.start, found[i + 1]?.start).replace(/~/g, '');
        const native = read[mention.start + mention.word.length] === '~';
        const parsed = parseSegment(segment, wholeSentence ? { med: null, word: '' } : { ...mention, native },
          i === 0 ? read.slice(0, mention.start).replace(/~/g, '') : '');
        if (native && mention.med) parsed.heard = sentence.match(word(mention.med.native))?.[0] || parsed.heard;
        if (wholeSentence) parsed.name = parsed.heard = mention.word || 'unknown';
        if (TABLET_COUNT.test(lower)) {
          parsed.slots = null;
          if (!parsed.flags.includes('unsupported')) parsed.flags.push('unsupported');
        }
        if (chunk.speaker) parsed.flags.push('speaker');
        if (cancelled) parsed.flags.push('cancelled');
        items.push({ id: items.length + 1, ...parsed, source: sentence, quotes: [sentence], opened: false, confirmed: false, removed: false });
      });
      // Unread words anywhere in a sentence may govern its other medicines, or the one before it.
      const added = items.slice(earlier);
      if (added.some((item) => item.unread)) {
        for (const item of added) {
          item.slots = null;
          if (!item.flags.includes('unsupported')) item.flags.push('unsupported');
        }
        if (earlier) amend(items.slice(0, earlier), sentence, '');
      }
      for (const item of added) {
        delete item.unread;
        if (governing) {
          item.flags.push('conflict');
          item.source = `${governing} ${item.source}`;
          item.quotes.unshift(governing);
        }
      }
    }
  }
  for (const item of items) {
    if (items.filter((o) => o.name.toLowerCase() === item.name.toLowerCase()).length > 1) item.flags.push('duplicate');
  }
  return { items, unparsed };
}

function state(item) {
  if (item.flags.includes('cancelled')) return 'cancelled';
  const missing = !item.name || !item.strength || !item.slots || item.days === null;
  if (missing || (!item.confirmed && item.flags.some((f) => BLOCK_FLAGS.includes(f)))) return 'block';
  return !item.confirmed && item.flags.some((f) => AMBER_FLAGS.includes(f)) ? 'amber' : 'ok';
}

const lockSeconds = (cards) => Math.max(20, 5 * cards);

function blockers(items, elapsed) {
  const live = items.filter((i) => !i.removed);
  const count = (test) => live.filter(test).length;
  const fix = count((i) => state(i) === 'block');
  const open = count((i) => state(i) !== 'cancelled' && !i.opened && i.flags.some((f) => AMBER_FLAGS.includes(f)));
  const cancelled = count((i) => state(i) === 'cancelled');
  const wait = lockSeconds(items.length) - elapsed;
  const out = [];
  if (fix) out.push(`${fix} to fix`);
  if (open) out.push(`${open} to open`);
  if (cancelled) out.push(`${cancelled} cancelled to resolve`);
  if (!count((i) => state(i) !== 'cancelled')) out.push('no medicine to approve');
  if (wait > 0) out.push(`${wait} s`);
  return out;
}

const SLOT_MINUTES = [480, 810, 1080, 1260];
const dueItems = (items, slot) => items.filter((i) => i.slots && i.slots[slot] > 0);

// The slot that starts at this minute of the day, if it has medicines and has not fired yet.
function dueSlot(items, minute, fired = new Set()) {
  const slot = SLOT_MINUTES.indexOf(minute);
  const due = slot < 0 || fired.has(slot) ? [] : dueItems(items, slot);
  return due.length ? { slot, items: due } : null;
}

// Splits speech text into pieces the TTS server accepts, preferring line, sentence, then word breaks.
function chunks(text, max = 599) {
  const parts = [];
  let rest = text.trim();
  while (rest.length > max) {
    const head = rest.slice(0, max + 1);
    const found = [/\n/g, /[.।?!] /g, / /g].map((p) => [...head.matchAll(p)].pop()).find((m) => m && m.index > 0);
    const at = found ? found.index + (found[0].length > 1 ? 1 : 0) : max;
    parts.push(rest.slice(0, at).trim());
    rest = rest.slice(at).trim();
  }
  return rest ? [...parts, rest] : parts;
}

// shortcut: no dates or course end; add scheduler in full build
function nextDose(items, hour) {
  const all = SLOT_MINUTES.map((m, slot) => ({ at: m / 60, slot, items: dueItems(items, slot) })).filter((s) => s.items.length);
  // A dose stays current for half an hour, so the button agrees with the reminder popup.
  const today = all.find((s) => s.at + 0.5 > hour);
  const pick = today || all[0];
  return pick ? { slot: pick.slot, tomorrow: !today, items: pick.items } : null;
}

// Patient-facing wording. Kannada and Hindi are not checked by native speakers.
const L = {
  en: { meal: { before: 'Before food', after: 'After food' }, again: 'Hear again', close: 'Close', voice: 'en-IN', language: 'English',
    slot: ['Morning', 'Afternoon', 'Evening', 'Night'],
    plain: ['in the morning', 'in the afternoon', 'in the evening', 'at night'],
    after: ['after breakfast', 'after lunch', 'in the evening after food', 'after dinner'],
    before: ['before breakfast', 'before lunch', 'in the evening before food', 'before dinner'],
    take: (what, when, n, look) => `Take ${n > 1 ? 'two' : 'one'} ${what} ${n > 1 ? 'tablets' : 'tablet'} ${when} (${look}).`,
    ask: 'ask your doctor or pharmacist how to recognise it', days: (d) => `For ${d} days.`,
    none: 'There is no medicine due. Ask your doctor.', next: (t) => (t ? 'Your next dose is tomorrow.' : 'Here is your next dose.'),
    check: 'Check the name on the strip.', title: (n) => `Medicines for ${n}`, footer: 'Always check the medicine name on the strip. Ask your doctor if you have questions.',
    words: ['Medicine', 'Time', 'Phone'], labels: ['What do I take now?', 'My reminders', 'Call me'], call: 'You will get a call. (simulated)' },
  hi: { meal: { before: 'खाने से पहले', after: 'खाने के बाद' }, again: 'फिर सुनें', close: 'बंद करें', voice: 'hi-IN', language: 'Hindi',
    slot: ['सुबह', 'दोपहर', 'शाम', 'रात'],
    plain: ['सुबह', 'दोपहर में', 'शाम को', 'रात को'],
    after: ['सुबह नाश्ते के बाद', 'दोपहर के खाने के बाद', 'शाम को खाने के बाद', 'रात के खाने के बाद'],
    before: ['सुबह नाश्ते से पहले', 'दोपहर के खाने से पहले', 'शाम को खाने से पहले', 'रात के खाने से पहले'],
    take: (what, when, n, look) => `${when} ${what} की ${n > 1 ? 'दो गोलियाँ' : 'एक गोली'} लीजिए (${look})।`,
    ask: 'पहचान के लिए डॉक्टर या दवा दुकानदार से पूछें', days: (d) => `${d} दिन तक।`,
    none: 'अभी कोई दवा नहीं है। डॉक्टर से पूछें।', next: (t) => (t ? 'आपकी अगली खुराक कल है।' : 'यह आपकी अगली खुराक है।'),
    check: 'पत्ते पर नाम जाँचें।', title: (n) => `${n} के लिए दवा`, footer: 'पत्ते पर दवा का नाम ज़रूर जाँचें। सवाल हो तो डॉक्टर से पूछें।',
    words: ['दवा', 'समय', 'फ़ोन'], labels: ['अभी कौन सी दवा लूँ?', 'मेरी याद दिलाने वाली बातें', 'मुझे फ़ोन करें'], call: 'आपको फ़ोन आएगा। (simulated)' },
  kn: { meal: { before: 'ಊಟಕ್ಕೆ ಮೊದಲು', after: 'ಊಟ ಆದ ಮೇಲೆ' }, again: 'ಮತ್ತೆ ಕೇಳಿ', close: 'ಮುಚ್ಚಿ', voice: 'kn-IN', language: 'Kannada',
    slot: ['ಬೆಳಿಗ್ಗೆ', 'ಮಧ್ಯಾಹ್ನ', 'ಸಂಜೆ', 'ರಾತ್ರಿ'],
    plain: ['ಬೆಳಿಗ್ಗೆ', 'ಮಧ್ಯಾಹ್ನ', 'ಸಂಜೆ', 'ರಾತ್ರಿ'],
    after: ['ಬೆಳಿಗ್ಗೆ ತಿಂಡಿ ಆದ ಮೇಲೆ', 'ಮಧ್ಯಾಹ್ನ ಊಟ ಆದ ಮೇಲೆ', 'ಸಂಜೆ ಊಟ ಆದ ಮೇಲೆ', 'ರಾತ್ರಿ ಊಟ ಆದ ಮೇಲೆ'],
    before: ['ಬೆಳಿಗ್ಗೆ ತಿಂಡಿಗೆ ಮೊದಲು', 'ಮಧ್ಯಾಹ್ನ ಊಟಕ್ಕೆ ಮೊದಲು', 'ಸಂಜೆ ಊಟಕ್ಕೆ ಮೊದಲು', 'ರಾತ್ರಿ ಊಟಕ್ಕೆ ಮೊದಲು'],
    take: (what, when, n, look) => `${when} ${what} ${n > 1 ? 'ಎರಡು ಮಾತ್ರೆ' : 'ಒಂದು ಮಾತ್ರೆ'} ತೆಗೆದುಕೊಳ್ಳಿ (${look}).`,
    ask: 'ಗುರುತಿಸಲು ವೈದ್ಯರನ್ನು ಅಥವಾ ಔಷಧ ಅಂಗಡಿಯವರನ್ನು ಕೇಳಿ', days: (d) => `${d} ದಿನ.`,
    none: 'ಈಗ ಯಾವ ಔಷಧಿಯೂ ಇಲ್ಲ. ವೈದ್ಯರನ್ನು ಕೇಳಿ.', next: (t) => (t ? 'ನಿಮ್ಮ ಮುಂದಿನ ಔಷಧಿ ನಾಳೆ.' : 'ನಿಮ್ಮ ಮುಂದಿನ ಔಷಧಿ ಇದು.'),
    check: 'ಮಾತ್ರೆ ಪಟ್ಟಿಯ ಮೇಲಿನ ಹೆಸರನ್ನು ನೋಡಿ.', title: (n) => `${n} ಅವರ ಔಷಧಿಗಳು`, footer: 'ಪಟ್ಟಿಯ ಮೇಲಿನ ಔಷಧಿಯ ಹೆಸರನ್ನು ತಪ್ಪದೆ ನೋಡಿ. ಪ್ರಶ್ನೆ ಇದ್ದರೆ ವೈದ್ಯರನ್ನು ಕೇಳಿ.',
    words: ['ಔಷಧಿ', 'ಸಮಯ', 'ಫೋನ್'], labels: ['ಈಗ ಯಾವ ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳಬೇಕು?', 'ನನ್ನ ನೆನಪೋಲೆಗಳು', 'ನನಗೆ ಫೋನ್ ಮಾಡಿ'], call: 'ನಿಮಗೆ ಫೋನ್ ಬರುತ್ತದೆ. (simulated)' },
};
const doseText = (item, slot, lang) => L[lang].take(`${item.name} ${item.strength}`, L[lang][item.food || 'plain'][slot],
  item.slots[slot], findMedicine(item.name)?.look[lang] || L[lang].ask);
const reminderLines = (items, lang) => L[lang].slot.flatMap((label, slot) => items.filter((i) => i.slots[slot] > 0)
  .map((i) => {
    const said = `${doseText(i, slot, lang)} ${L[lang].days(i.days)}`;
    return said.startsWith(label) ? said : `${label}: ${said}`;
  }));

function spokenDose(next, lang) {
  const t = L[lang];
  if (!next) return t.none;
  return [t.next(next.tomorrow), ...next.items.map((i) => doseText(i, next.slot, lang)), t.check].join(' ');
}

// View only, never feeds extraction: hand-written lines for unedited samples, otherwise card templates.
const VIEW_WORDS = {
  en: ['needs review', 'cancelled', 'from extracted card, check original', 'not translated'],
  hi: ['जाँच ज़रूरी है', 'रद्द', 'निकाले गए कार्ड से, मूल देखें', 'अनुवाद नहीं हुआ'],
  kn: ['ಪರಿಶೀಲನೆ ಬೇಕು', 'ರದ್ದು', 'ಕಾರ್ಡ್\u200cನಿಂದ ತೆಗೆದದ್ದು, ಮೂಲ ನೋಡಿ', 'ಅನುವಾದ ಆಗಿಲ್ಲ'],
};
function translate(text, lang) {
  const sample = Object.keys(SAMPLES).find((k) => SAMPLES[k] === text);
  if (sample) return LINES.map((line) => ({ original: line[sample], text: line[lang], lang }));
  const { items } = extract(text);
  const [review, cancelled, fromCard, untranslated] = VIEW_WORDS[lang];
  let patient = false;
  return text.split('\n').filter((l) => l.trim()).map((original) => {
    const line = clean(original);
    const label = line.match(SPEAKER)?.[1];
    if (label) patient = label.search(DOCTOR) !== 0;
    // A line holding any patient speech is never rewritten as an instruction.
    const mine = patient ? [] : items.filter((i) => i.quotes.some((q) => line.includes(q)));
    if (!mine.length) return { original, text: `${original} [${untranslated}]`, lang: '' };
    const said = mine.map((i) => {
      const status = state(i);
      if (status === 'cancelled') return `${i.name}: ${cancelled}.`;
      if (status === 'block') return `${i.name}: ${review}.`;
      return [...i.slots.flatMap((n, slot) => (n ? [doseText(i, slot, lang)] : [])), L[lang].days(i.days)].join(' ');
    });
    return { original, text: `${said.join(' ')} [${fromCard}]`, lang };
  });
}

function init() {
  const $ = (selector) => document.querySelector(selector);
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const button = (label, onclick, className = '') => el('button', { type: 'button', textContent: label, onclick, className });
  const app = { screen: 1, patient: 0, items: [], unparsed: [], elapsed: 0, approved: null, pending: null };
  const STATE_WORDS = { block: 'Needs fixing', amber: 'Check', cancelled: 'Cancelled', ok: 'OK' };
  const ORDER = ['block', 'amber', 'cancelled', 'ok'];
  const REASONS = {
    near: (i) => `Name not exact: heard ${i.heard}, did you mean ${i.name} ${findMedicine(i.name)?.strength || ''}?`,
    unknown: () => 'Not in the sample medicine list. Check the name.',
    'strength-differs': (i) => `Spoken strength differs from the list (${findMedicine(i.name)?.strength || 'see list'}).`,
    conflict: () => 'Conflicting or negated instructions in this sentence.',
    unsupported: () => 'Dose or instruction this demo cannot read. Check the sentence.',
    script: (i) => `Name heard in Indian script (${i.heard}). Check it is ${i.name}.`,
    suffix: (i) => `Heard "${i.heard}": this may be a different combination medicine.`,
    duplicate: () => 'The same medicine appears more than once.',
    restored: () => 'Restored after being cancelled. Check it.',
    lookalike: (i) => {
      const other = findMedicine(i.name)?.confusable;
      return other ? `Looks or sounds like ${other}. Check the name.` : 'The heard name had a lookalike. Check the name.';
    },
    later: () => 'A later sentence changes or adds a condition to this. Read the full quote.',
    'strength-list': () => 'Strength not spoken; taken from the sample list.',
    'food-missing': () => 'Food timing not stated.',
    twice: () => '"Twice a day" read as morning and night.',
    speaker: () => 'No speaker label; assumed to be the doctor.',
    cancelled: () => 'The doctor appears to have cancelled or negated this.',
  };
  const doseWords = (slots) => TIMES.flatMap((w, i) => (slots[i] ? [`${w} ${slots[i]}`] : [])).join(', ');
  const say = (message) => { $('#status').textContent = message; };
  const ICONS = {
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  };
  const icon = (d) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', d);
    svg.append(path);
    return svg;
  };

  function show(screen) {
    app.screen = screen;
    for (let n = 1; n <= 5; n++) {
      $(`#s${n}`).hidden = n !== screen;
      $(`#tab${n}`).setAttribute('aria-current', n === screen ? 'step' : 'false');
    }
  }

  // Cancels anything that depends on the draft being unchanged.
  function revoke() {
    hush();
    $('#reminder').close();
    $('#reminder').replaceChildren();
    Object.assign(app, { clock: 420, fired: new Set() });
    clearTimeout(app.pending);
    app.pending = null;
    app.approved = null;
    document.body.classList.remove('approved');
    $('#finger').hidden = true;
    renderOutputs();
  }

  function reset() {
    Object.assign(app, { items: [], unparsed: [], elapsed: 0 });
    revoke();
    renderReview();
  }

  function beforeChange() {
    const wasApproved = Boolean(app.approved);
    revoke();
    if (wasApproved) {
      app.elapsed = 0;
      app.items.forEach((i) => Object.assign(i, { opened: false, confirmed: false }));
      say('Approval removed because a card changed. Review again.');
    }
    return wasApproved;
  }

  function edit(item, field, input) {
    const redraw = beforeChange();
    const raw = input.value.trim();
    item.draft = { ...item.draft, [field]: input.value };
    item.confirmed = false;
    item.opened = true;
    if (field === 'name') item.name = raw.toLowerCase() === 'unknown' ? '' : raw;
    if (field === 'strength') item.strength = /^\d+(\.\d+)?\s*(mg|mcg|g)$/i.test(raw) ? raw : '';
    if (field === 'slots') {
      const m = raw.match(/^([0-2])\s*-\s*([0-2])\s*-\s*([0-2])\s*-\s*([0-2])$/);
      item.slots = m && raw.match(/[12]/) ? m.slice(1).map(Number) : null;
    }
    if (field === 'food') item.food = raw || null;
    if (field === 'days') item.days = /^\d+$/.test(raw) && raw >= 1 && raw <= 365 ? Number(raw) : null;
    if (redraw) {
      renderReview();
      document.getElementById(input.id)?.focus();
      return;
    }
    const card = input.closest('.card');
    card.className = `card ${state(item)}`;
    card.querySelector('.badge').textContent = STATE_WORDS[state(item)];
    card.querySelector('h3').replaceChildren(...heading(item));
    card.querySelector('.summary').replaceChildren(...summary(item));
    card.querySelector('ul').replaceChildren(...reasons(item));
    updateLock();
  }

  function act(item, change) {
    beforeChange();
    change();
    renderReview();
    document.getElementById(`card${item.id}`)?.focus();
  }

  function field(item, key, label, value, props = {}) {
    const id = `f${item.id}-${key}`;
    const input = el(key === 'food' ? 'select' : 'input', { id, ...props });
    if (key === 'food') {
      for (const [v, t] of [['', 'Not stated'], ['after', 'After food'], ['before', 'Before food']]) {
        input.append(el('option', { value: v, textContent: t }));
      }
    }
    input.value = item.draft?.[key] ?? value ?? '';
    input.addEventListener('input', () => edit(item, key, input));
    return el('label', { htmlFor: id }, label, input);
  }

  const heading = (item) => [item.name || 'Name missing', ' ', el('strong', { textContent: item.strength || 'Strength not stated' })];
  const summary = (item) => [
    el('div', { className: 'dose' }, ...L.en.slot.map((name, i) => el('div',
      { className: item.slots?.[i] ? 'slot on' : 'slot' },
      el('span', { textContent: name }), el('strong', { textContent: item.slots ? String(item.slots[i]) : '?' })))),
    el('p', { textContent: `Food: ${item.food ? `${item.food} food` : 'Not stated'}. Days: ${item.days ?? 'Not stated'}.` }),
  ];
  const reasons = (item) => item.flags.map((f) => el('li', { textContent: REASONS[f](item) }));

  function renderCard(item) {
    const status = state(item);
    const card = el('article', { id: `card${item.id}`, tabIndex: -1, className: `card ${item.removed ? 'removed' : status}` });
    card.append(el('p', { className: 'badge', textContent: item.removed ? 'Removed' : STATE_WORDS[status] }),
      el('h3', {}, ...heading(item)));
    if (item.removed) return card;
    card.append(el('div', { className: 'summary' }, ...summary(item)),
      el('ul', {}, ...reasons(item)),
      el('blockquote', { textContent: item.source }));
    const actions = el('div', { className: 'actions' });
    if (status === 'cancelled') {
      actions.append(
        button('Confirm removal', () => act(item, () => { item.removed = true; })),
        button('Restore', () => act(item, () => {
          item.flags = [...item.flags.filter((f) => f !== 'cancelled'), 'restored'];
          item.confirmed = false;
        })),
      );
    } else {
      const needsConfirm = status === 'block' || item.flags.some((f) => BLOCK_FLAGS.includes(f));
      if (status === 'block' || item.opened) {
        card.append(el('div', { className: 'fields' },
          field(item, 'name', 'Name', item.name, { type: 'text', autocomplete: 'off' }),
          field(item, 'strength', 'Strength (e.g. 500 mg)', item.strength, { type: 'text', autocomplete: 'off' }),
          field(item, 'slots', 'Dose morning-afternoon-evening-night (e.g. 1-0-0-1)', item.slots?.join('-'), { type: 'text', autocomplete: 'off' }),
          field(item, 'food', 'Food', item.food),
          field(item, 'days', 'Days (1-365)', item.days, { type: 'number', min: 1, max: 365 })));
        card.querySelector('input').setAttribute('list', 'medicines');
      } else {
        // Opening is not a change, so it does not revoke an approval.
        actions.append(button(status === 'amber' ? 'Open' : 'Open to edit', () => {
          item.opened = true;
          renderReview();
          document.getElementById(`card${item.id}`)?.focus();
        }));
      }
      if (needsConfirm) {
        actions.append(
          button('Confirm', () => {
            if (!item.name || item.name === 'unknown' || !item.strength || !item.slots || item.days === null) {
              say('Cannot confirm: fill name, strength with unit, dose and days with valid values.');
              return;
            }
            act(item, () => Object.assign(item, { confirmed: true, opened: true }));
            say(`${item.name} confirmed.`);
          }, 'primary'),
          button('Remove', () => act(item, () => { item.removed = true; })),
        );
      }
    }
    card.append(actions);
    return card;
  }

  function renderReview() {
    const rank = (i) => (i.removed ? ORDER.length : ORDER.indexOf(state(i)));
    $('#count').textContent = app.items.length ? `${app.items.length} cards` : 'No cards yet. Add a consultation and press Extract.';
    $('#cards').replaceChildren(...[...app.items].sort((a, b) => rank(a) - rank(b)).map(renderCard));
    $('#unparsed').hidden = !app.unparsed.length;
    $('#unparsed ul').replaceChildren(...app.unparsed.map((line) => el('li', { textContent: line })));
    updateLock();
  }

  function updateLock() {
    const why = blockers(app.items, app.elapsed);
    const approve = $('#approve');
    approve.disabled = Boolean(why.length || app.pending || app.approved);
    approve.textContent = app.approved ? 'Approved (simulated)' : why.length ? `Locked: ${why.join(', ')}` : 'Approve';
  }

  function approve() {
    if (app.pending || app.approved || blockers(app.items, app.elapsed).length) return;
    $('#finger').hidden = false;
    app.pending = setTimeout(() => {
      app.pending = null;
      $('#finger').hidden = true;
      if (blockers(app.items, app.elapsed).length) return updateLock();
      app.approved = structuredClone({ patient: PATIENTS[app.patient], items: app.items.filter((i) => !i.removed) });
      $('#sheetlang').value = app.approved.patient.lang;
      document.body.classList.add('approved');
      renderOutputs();
      updateLock();
      show(4);
      say('Approved (simulated). Printout and patient phone are ready.');
    }, 1800);
    updateLock();
  }

  const draw = (label, viewBox, shapes, className) => {
    const make = (tag, attrs) => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      return node;
    };
    const svg = make('svg', { viewBox, class: className, ...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' }) });
    svg.append(...shapes.map(([tag, attrs]) => make(tag, attrs)));
    return svg;
  };
  const ink = { stroke: '#14240f', 'stroke-width': 3 };
  const line = (d) => ['path', { d, ...ink, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }];
  const disc = (cx, cy, r, fill) => ['circle', { cx, cy, r, ...ink, fill }];
  // Morning: sun rising. Afternoon: full sun. Evening: sun setting. Night: moon.
  const SLOT_ART = [
    [line('M4 40h40M12 40a12 12 0 0 1 24 0M24 22V6M17 13l7-7 7 7M6 27l5 4M42 27l-5 4')],
    [disc(24, 24, 10, '#ffc21a'), line('M24 3v6M24 39v6M3 24h6M39 24h6M9 9l4 4M35 35l4 4M39 9l-4 4M9 39l4-4')],
    [line('M4 40h40M12 40a12 12 0 0 1 24 0M24 6v16M17 15l7 7 7-7M6 27l5 4M42 27l-5 4')],
    [['path', { d: 'M30 5a20 20 0 1 0 13 28A17 17 0 0 1 30 5z', ...ink, fill: '#26357a' }]],
  ];
  const slotArt = (slot, label) => draw(label, '0 0 48 48', SLOT_ART[slot], 'art');
  // Drawn from the same look words the patient hears; an unlisted medicine gets no picture.
  const tabletArt = (name) => {
    const look = findMedicine(name)?.look.en;
    if (!look) return '';
    const size = look.includes('small') ? 0.7 : look.includes('large') ? 1 : 0.85;
    const long = look.includes('long');
    const [w, h] = (long ? [58, 22] : look.includes('oval') ? [52, 30] : [40, 40]).map((n) => n * size);
    const fill = look.includes('yellow') ? '#ffd83d' : look.includes('pink') ? '#f5a3bd' : '#fff';
    const style = { ...ink, 'stroke-width': 2.5, fill };
    const shape = look.includes('oval') ? ['ellipse', { cx: 32, cy: 24, rx: w / 2, ry: h / 2, ...style }]
      : ['rect', { x: 32 - w / 2, y: 24 - h / 2, width: w, height: h, rx: h / 2, ...style }];
    return draw(look, '0 0 64 48', [shape, ...(look.includes('line') ? [line(`M32 ${24 - h / 2}v${h}`)] : [])], 'pill');
  };
  const plateArt = () => draw('', '0 0 64 48', [disc(40, 24, 19, '#fff'), disc(40, 24, 9, '#e8c37a'), line('M9 6v36M4 6v9a5 5 0 0 0 10 0V6')], 'art');
  // Patient-language words with small English underneath.
  const both = (lang, pick) => [el('strong', { textContent: pick(L[lang]) }),
    ...(lang === 'en' ? [] : [el('small', { lang: 'en', textContent: pick(L.en) })])];
  const foodArt = (item, lang) => (item.food ? [el('div', { className: 'food' }, plateArt(), ...both(lang, (t) => t.meal[item.food]))] : []);
  const dots = (n) => draw(n ? `${n} tablet` : 'none', '0 0 64 32', n === 2 ? [disc(16, 16, 13, '#14690a'), disc(48, 16, 13, '#14690a')]
    : n ? [disc(32, 16, 14, '#14690a')] : [['path', { d: 'M24 16h16', stroke: '#9aa8b4', 'stroke-width': 2 }]], 'dot');

  function medicineBlock(item, lang) {
    return el('section', { className: 'med' },
      el('div', { className: 'medhead' }, tabletArt(item.name),
        el('h4', { textContent: `${item.name} ${item.strength}`, lang: 'en' }),
        el('div', {}, ...both(lang, (t) => t.days(item.days)))),
      el('div', { className: 'medrow' }, ...item.slots.map((n, slot) => el('div', { className: 'cell' },
        slotArt(slot, ''), ...both(lang, (t) => t.slot[slot]), dots(n))),
      ...foodArt(item, lang)));
  }

  function sheet({ patient, items }, lang) {
    const row = (tag, cells) => el('tr', {}, ...cells.map((c) => el(tag, { textContent: c })));
    const front = el('div', { className: 'page' },
      el('h3', { textContent: `Prescription for ${patient.en}` }),
      el('table', {},
        el('thead', {}, row('th', ['Medicine', 'Strength', 'Dose', 'Food', 'Days'])),
        el('tbody', {}, ...items.map((i) => row('td', [i.name, i.strength, `${i.slots.join('-')} (${doseWords(i.slots)})`,
          i.food ? `${i.food} food` : '', String(i.days)])))),
      el('p', { textContent: 'Simulated approval (demo)' }));
    const back = el('div', { className: 'page back', lang },
      el('h3', {}, ...both(lang, (t) => t.title(lang === patient.lang && t !== L.en ? patient.name : patient.en))),
      ...items.map((i) => medicineBlock(i, lang)),
      el('div', {}, ...both(lang, (t) => t.footer)));
    return [front, back];
  }

  let turn = 0;
  let audio = null;
  const talking = (on) => $('.handset')?.classList.toggle('talking', on);
  function hush() {
    turn += 1;
    audio?.pause();
    audio = null;
    window.speechSynthesis?.cancel();
    talking(false);
  }

  function browserVoice(text, lang, note) {
    const synth = window.speechSynthesis;
    const local = (synth?.getVoices() || []).filter((v) => v.localService === true);
    const tag = (v) => v.lang.toLowerCase().replace('_', '-');
    const voice = local.find((v) => tag(v) === L[lang].voice.toLowerCase()) || local.find((v) => tag(v).split('-')[0] === lang);
    note.textContent = voice ? '' : `no offline ${L[lang].language} voice`;
    if (!voice) return talking(false);
    synth.speak(Object.assign(new SpeechSynthesisUtterance(text),
      { voice, lang: voice.lang, onstart: () => talking(true), onend: () => talking(false), onerror: () => talking(false) }));
  }

  // Local TTS server first; static hosting has none, so fall back to the browser voice.
  function speak(text, lang, note) {
    hush();
    const mine = turn;
    note.textContent = '';
    // Short chunks start sooner on a slow server. The server rejects the Latin demo tag in Indian voices.
    const parts = chunks(text.replace(/s*(simulated)/g, ''), 250);
    const load = (n) => new Audio(`/tts?lang=${lang}&text=${encodeURIComponent(parts[n])}`);
    let ready = null;
    const play = (n) => {
      if (n >= parts.length) return talking(false);
      const player = ready || load(n);
      ready = null;
      note.textContent = 'Preparing voice…';
      let failed = false;
      // An error event and a rejected play() both arrive; only the first counts.
      const fail = () => {
        if (failed || mine !== turn) return;
        failed = true;
        player.pause();
        browserVoice(parts.slice(n).join('\n'), lang, note);
      };
      player.onerror = fail;
      player.onplaying = () => {
        if (mine !== turn) return;
        note.textContent = '';
        talking(true);
        if (n + 1 < parts.length) ready = load(n + 1); // fetch the next piece while this one plays
      };
      player.onended = () => { if (mine === turn) play(n + 1); };
      audio = player;
      player.play().catch(fail);
    };
    play(0);
  }

  function tell(text, lang) {
    $('#spoken').textContent = text;
    speak(text, lang, $('#voice'));
  }

  const timeText = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  function showTime() {
    $('#clock').hidden = !app.approved;
    $('#time').textContent = timeText(app.clock);
  }

  function remind() {
    const due = app.approved && dueSlot(app.approved.items, app.clock, app.fired);
    if (!due) return;
    app.fired.add(due.slot);
    const { lang } = app.approved.patient;
    const t = L[lang];
    const words = (l) => spokenDose({ ...due, tomorrow: false }, l);
    const box = $('#reminder');
    const note = el('p', { lang: 'en' });
    const hear = (l) => () => speak(words(l), l, note);
    box.lang = lang;
    box.replaceChildren(
      el('div', { className: 'when' }, el('img', { src: 'logo.png', alt: '', width: 90, height: 73 }), slotArt(due.slot, t.slot[due.slot]),
        el('h2', { id: 'remindhead', textContent: `${t.slot[due.slot]} ${timeText(app.clock)}` })),
      ...due.items.map((i) => el('div', { className: 'due' }, tabletArt(i.name),
        el('h3', { lang: 'en', textContent: `${i.name} ${i.strength}` }), ...foodArt(i, lang))),
      el('p', { className: 'say', textContent: words(lang) }),
      ...(lang === 'en' ? [] : [el('p', { lang: 'en', textContent: words('en') })]),
      note,
      el('div', { className: 'actions' }, button(t.again, hear(lang), 'primary'),
        el('button', { type: 'button', lang: 'en', textContent: 'Hear in English', onclick: hear('en') }),
        button(t.close, () => { hush(); box.close(); })));
    box.showModal();
    box.scrollTop = 0; // focusing a button would scroll past the pictures
    hear(lang)();
  }

  function setClock(minute) {
    if (!app.approved) return;
    hush();
    app.clock = minute;
    app.fired.clear();
    showTime();
    remind();
  }

  function renderOutputs() {
    const done = app.approved;
    renderSheet();
    $('#printing').hidden = !done;
    showTime();
    if (!done) {
      $('#phone').replaceChildren(el('p', { className: 'empty', textContent: NOT_APPROVED }));
      return;
    }
    // Picture first, one word under it; the full question stays as the accessible name.
    const tile = (picture, word, label, onclick, className) => {
      const node = el('button', { type: 'button', className, onclick }, picture, el('span', { textContent: word }));
      node.setAttribute('aria-label', label);
      return node;
    };
    const { lang } = done.patient;
    const t = L[lang];
    const picture = (n, node, onclick, className) => tile(node, t.words[n], `${t.words[n]}: ${t.labels[n]}`, onclick, className);
    $('#phone').replaceChildren(el('div', { className: 'handset', lang },
      picture(0, el('img', { src: 'logo.png', alt: '' }),
        () => tell(spokenDose(nextDose(done.items, app.clock / 60), lang), lang), 'ask'),
      el('div', { className: 'more' },
        picture(1, icon(ICONS.clock), () => tell(reminderLines(done.items, lang).join('\n'), lang), 'times'),
        picture(2, icon(ICONS.phone), () => tell(t.call, lang), 'call')),
      el('p', { id: 'spoken', ariaLive: 'polite' }),
      el('p', { id: 'voice', lang: 'en' })));
  }

  function renderSheet() {
    $('#sheet').replaceChildren(...(app.approved ? sheet(app.approved, $('#sheetlang').value)
      : [el('p', { className: 'empty', textContent: NOT_APPROVED })]));
  }

  // Display only: nothing here becomes a card until Extract.
  function renderHeard() {
    clearTimeout(app.listening);
    const { items, unparsed } = extract($('#transcript').value);
    $('#heard').hidden = !items.length && !unparsed.length;
    $('#heard ul').replaceChildren(...items.map((i) => {
      const status = state(i);
      const unsafe = status === 'block' || status === 'cancelled';
      return el('li', { className: status },
        el('strong', { textContent: unsafe ? i.name : `${i.name} ${i.strength}` }), `: ${STATE_WORDS[status]}. `,
        unsafe ? 'Needs review.' : `${doseWords(i.slots)}; ${i.food ? `${i.food} food` : 'food not stated'}; ${i.days} days.`);
    }), ...unparsed.map((text) => el('li', { className: 'block', textContent: `Not read as a medicine: ${text}` })));
  }

  function renderScript() {
    const lang = $('#scriptlang').value;
    const labels = ['Clear', 'Misheard name', 'Look-alike', 'Cancelled'];
    $('#script ol').replaceChildren(...SCRIPTS[lang].map((text, i) => el('li', {},
      el('span', { className: 'chip', textContent: labels[i] }), ' ', el('span', { lang, textContent: text }))));
    $('#transcript').placeholder = `${SCRIPTS[lang][0]} (typing and pasting also work)`;
  }

  function renderTranslation() {
    const lang = $('#view').value;
    const text = $('#transcript').value;
    $('#translation').replaceChildren(...(lang && text.trim() ? translate(text, lang).map((row) => el('li', {},
      el('p', { textContent: row.text, lang: row.lang }), el('p', { className: 'original', textContent: row.original }))) : []));
  }

  PATIENTS.forEach((patient, index) => {
    const radio = el('input', { type: 'radio', name: 'patient', checked: index === 0 });
    radio.addEventListener('change', () => {
      app.patient = index;
      $('#transcript').value = '';
      reset();
      renderTranslation();
      renderHeard();
      say(`Patient changed to ${patient.en}. Consultation cleared.`);
    });
    $('#patients').append(el('label', { className: 'choice' }, radio,
      el('span', { textContent: `${patient.name} (${patient.en}), ${patient.phone}, ${patient.language}` })));
  });
  $('#medicines').append(...MEDICINES.map((m) => el('option', { value: m.name })));
  for (let n = 1; n <= 5; n++) $(`#tab${n}`).addEventListener('click', () => show(n));
  $('#next').addEventListener('click', () => show(2));
  $('#transcript').addEventListener('input', () => {
    reset();
    renderTranslation();
    clearTimeout(app.listening);
    $('#heard').hidden = true;
    app.listening = setTimeout(renderHeard, 1200);
  });
  $('#scriptlang').addEventListener('change', renderScript);
  $('#sheetlang').addEventListener('change', renderSheet);
  $('#jumps').append(...SLOT_MINUTES.map((minute, slot) => button(`${L.en.slot[slot]} ${timeText(minute).replace(/^0/, '')}`, () => setClock(minute - 3))));
  $('#settime').addEventListener('change', () => {
    const [h, m] = $('#settime').value.split(':').map(Number);
    if (Number.isInteger(m)) setClock(h * 60 + m);
  });
  $('#reminder').addEventListener('cancel', hush);
  // One simulated minute per second, only while the patient phone is on screen.
  setInterval(() => {
    if (!app.approved || app.screen !== 5 || document.hidden || $('#reminder').open) return;
    app.clock = (app.clock + 1) % 1440;
    if (!app.clock) app.fired.clear();
    showTime();
    remind();
  }, 1000);
  $('#view').addEventListener('change', renderTranslation);
  for (const lang of Object.keys(SAMPLES)) {
    $(`#sample-${lang}`).addEventListener('click', () => {
      reset();
      $('#transcript').value = SAMPLES[lang];
      renderTranslation();
      renderHeard();
      say(`${L[lang].language} sample consultation loaded.`);
    });
  }
  $('#extract').addEventListener('click', () => {
    reset();
    Object.assign(app, extract($('#transcript').value));
    renderReview();
    show(3);
    say(`${app.items.length} cards extracted.`);
  });
  $('#approve').addEventListener('click', approve);
  $('#print').addEventListener('click', () => window.print());
  window.speechSynthesis?.getVoices(); // starts async voice loading; speak() re-reads the list
  setInterval(() => {
    if (app.screen !== 3 || document.hidden || !app.items.length || app.approved) return;
    app.elapsed += 1;
    updateLock();
  }, 1000);
  // Browsers may restore typed text on reload; nothing is meant to survive it.
  $('#transcript').value = '';
  $('#view').value = '';
  $('#scriptlang').value = 'en';
  renderScript();
  reset();
  show(1);
}

if (typeof module !== 'undefined') {
  module.exports = { MEDICINES, PATIENTS, SAMPLES, LINES, extract, translate, state, lockSeconds, blockers, nextDose, spokenDose, reminderLines, SCRIPTS, dueSlot, chunks };
}
if (typeof document !== 'undefined') init();
