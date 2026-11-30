"""GET /tts?lang=en|kn|hi&text=... -> audio/wav. Never logs request text."""
import io
import re
import sys
import threading
import unicodedata
import wave
from array import array
from collections import OrderedDict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

MAX_CHARS = 600
LANGS = ('en', 'kn', 'hi')

# Latin-script words the Indic models cannot read: (Hindi, Kannada).
LATIN = {
    'dolo': ('डोलो', 'ಡೋಲೋ'), 'crocin': ('क्रोसिन', 'ಕ್ರೋಸಿನ್'), 'azithral': ('एज़िथ्रल', 'ಅಜಿಥ್ರಾಲ್'),
    'azithrel': ('एज़िथ्रेल', 'ಅಜಿಥ್ರೆಲ್'),  # spelled this way in the demo consultation
    'augmentin': ('ऑगमेंटिन', 'ಆಗ್ಮೆಂಟಿನ್'), 'cetzine': ('सेटज़ीन', 'ಸೆಟ್ಜಿನ್'), 'cetanil': ('सेटानिल', 'ಸೆಟಾನಿಲ್'),
    'pan': ('पैन', 'ಪ್ಯಾನ್'), 'zyrtec': ('ज़िरटेक', 'ಜಿರ್ಟೆಕ್'), 'amlong': ('एमलोंग', 'ಆಮ್ಲಾಂಗ್'),
    'telma': ('टेल्मा', 'ಟೆಲ್ಮಾ'), 'glycomet': ('ग्लाइकोमेट', 'ಗ್ಲೈಕೊಮೆಟ್'),
    'mg': ('मिलीग्राम', 'ಮಿಲಿಗ್ರಾಂ'),
}
POINT = {'en': 'point', 'hi': 'दशमलव', 'kn': 'ಪಾಯಿಂಟ್'}

EN_ONES = ('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen '
           'sixteen seventeen eighteen nineteen').split()
EN_TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split()
HI = ('शून्य एक दो तीन चार पांच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस '
      'बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस '
      'चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ '
      'साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी '
      'अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे').split()
KN_ONES = ('ಸೊನ್ನೆ ಒಂದು ಎರಡು ಮೂರು ನಾಲ್ಕು ಐದು ಆರು ಏಳು ಎಂಟು ಒಂಬತ್ತು ಹತ್ತು ಹನ್ನೊಂದು ಹನ್ನೆರಡು ಹದಿಮೂರು ಹದಿನಾಲ್ಕು '
           'ಹದಿನೈದು ಹದಿನಾರು ಹದಿನೇಳು ಹದಿನೆಂಟು ಹತ್ತೊಂಬತ್ತು').split()
KN_TENS = 'ಇಪ್ಪತ್ತು ಮೂವತ್ತು ನಲವತ್ತು ಐವತ್ತು ಅರವತ್ತು ಎಪ್ಪತ್ತು ಎಂಬತ್ತು ತೊಂಬತ್ತು'.split()
KN_HUNDREDS = 'ನೂರು ಇನ್ನೂರು ಮುನ್ನೂರು ನಾನೂರು ಐನೂರು ಆರುನೂರು ಏಳುನೂರು ಎಂಟುನೂರು ಒಂಬೈನೂರು'.split()
KN_VOWEL_SIGNS = {'ಒ': 'ೊ', 'ಎ': 'ೆ', 'ಏ': 'ೇ', 'ಐ': 'ೈ', 'ಆ': 'ಾ'}


def number_words(n, lang):
    """0..99999 as spoken words."""
    if n >= 1000:
        head, rest = divmod(n, 1000)
        thousand = {'en': 'thousand', 'hi': 'हज़ार', 'kn': 'ಸಾವಿರದ' if rest else 'ಸಾವಿರ'}[lang]
        return f'{number_words(head, lang)} {thousand}' + (f' {number_words(rest, lang)}' if rest else '')
    if n >= 100:
        head, rest = divmod(n, 100)
        if lang == 'kn':
            hundred = KN_HUNDREDS[head - 1]
            hundred = hundred[:-1] if rest else hundred
        else:
            hundred = f'{number_words(head, lang)} ' + ('hundred' if lang == 'en' else 'सौ')
        return hundred + (f' {number_words(rest, lang)}' if rest else '')
    if lang == 'hi':
        return HI[n]
    ones = EN_ONES if lang == 'en' else KN_ONES
    if n < 20:
        return ones[n]
    tens, unit = divmod(n, 10)
    if lang == 'en':
        return EN_TENS[tens - 2] + (f' {EN_ONES[unit]}' if unit else '')
    word = KN_TENS[tens - 2]
    if not unit:
        return word
    tail = KN_ONES[unit]
    return word[:-1] + KN_VOWEL_SIGNS.get(tail[0], tail[0]) + tail[1:]


def spoken_number(match, lang):
    whole, _, fraction = match.group().partition('.')
    digits = lambda s: ' '.join(number_words(int(d), lang) for d in s)
    # Long numbers and leading zeros (phone numbers, "05") are read digit by digit.
    words = digits(whole) if len(whole) > 5 or (len(whole) > 1 and whole[0] == '0') else number_words(int(whole), lang)
    if fraction:
        words += f' {POINT[lang]} {digits(fraction)}'
    return f' {words} '


class Unspeakable(ValueError):
    pass


def normalize(text, lang, vocab):
    """Split into sentences the model can say in full; raise rather than drop anything meaningful."""
    text = unicodedata.normalize('NFC', text)
    text = re.sub(r'[०-९೦-೯]', lambda m: str(unicodedata.digit(m.group())), text)
    text = re.sub(r'(?<=\d),(?=\d)', '', text)
    if lang == 'en':
        text = re.sub(r'(?<![A-Za-z])mg(?![A-Za-z])', ' milligrams ', text, flags=re.I)
    else:
        column = 0 if lang == 'hi' else 1
        pattern = r'(?<![A-Za-z])(' + '|'.join(LATIN) + r')(?![A-Za-z])'
        text = re.sub(pattern, lambda m: f' {LATIN[m.group().lower()][column]} ', text, flags=re.I | re.A)
    text = re.sub(r'[0-9]+(\.[0-9]+)?', lambda m: spoken_number(m, lang), text)

    sentences = []
    for part in re.split(r'[.!?।॥\n]+', text):
        kept = []
        for char in part:
            if char in vocab and char != '_':
                kept.append(char)
            elif char.isspace() or char in ',;:"\'()-–—“”‘’…':
                kept.append(' ')
            elif char not in '‌‍':
                raise Unspeakable
        sentence = ' '.join(''.join(kept).split())
        if any(unicodedata.category(c)[0] in 'LN' for c in sentence):
            sentences.append(sentence)
    if not sentences:
        raise Unspeakable
    return sentences


def load(lang):
    path = f'/models/{lang}'
    with open(f'{path}/tokens.txt', encoding='utf-8') as f:
        vocab = {line[0] for line in f if line.strip()} - {' '}
    import sherpa_onnx  # imported here so the server still runs if the runtime was not installed

    config = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f'{path}/model.onnx', tokens=f'{path}/tokens.txt'),
        num_threads=4))
    return sherpa_onnx.OfflineTts(config), vocab


MODELS = {}
LOCK = threading.Lock()
SLOTS = threading.BoundedSemaphore(8)  # running plus queued requests
CACHE = OrderedDict()  # in memory only, oldest dropped first


def synthesize(lang, text):
    tts, vocab = MODELS[lang]
    sentences = normalize(text, lang, vocab)
    pcm = array('h')
    for sentence in sentences:
        audio = tts.generate(sentence, sid=0, speed=0.9)
        if not len(audio.samples):
            raise RuntimeError('empty audio')
        if pcm:
            pcm.extend(array('h', [0]) * (audio.sample_rate // 4))
        pcm.extend(int(max(-1.0, min(1.0, s)) * 32767) for s in audio.samples)
    out = io.BytesIO()
    with wave.open(out, 'wb') as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(audio.sample_rate)
        wav.writeframes(pcm.tobytes())
    return out.getvalue()


class Handler(BaseHTTPRequestHandler):
    timeout = 15

    def log_message(self, *args):  # request lines contain the spoken text
        pass

    def reply(self, status, body, content_type='text/plain'):
        try:
            self.send_response(status)
            self.send_header('Content-Type', content_type)
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(body)
        except OSError:  # the browser stopped waiting
            pass

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path != '/tts':
            return self.reply(404, b'not found')
        query = parse_qs(url.query)
        lang = query.get('lang', [''])[0]
        text = query.get('text', [''])[0]
        if lang not in LANGS or not text.strip() or len(text) > MAX_CHARS:
            return self.reply(400, b'need lang=en|kn|hi and 1-600 characters of text')
        if lang not in MODELS:
            return self.reply(503, b'this voice is not installed')
        if not SLOTS.acquire(blocking=False):
            return self.reply(503, b'busy')
        try:
            body = CACHE.get((lang, text))  # cache hits never wait for the model
            if not body:
                with LOCK:
                    body = CACHE.get((lang, text)) or synthesize(lang, text)
                    CACHE[lang, text] = body
                    if len(CACHE) > 32:
                        CACHE.popitem(last=False)
        except Unspeakable:
            return self.reply(422, b'text contains something this voice cannot speak')
        except Exception as error:
            print('synthesis failed:', type(error).__name__, file=sys.stderr, flush=True)
            return self.reply(500, b'synthesis failed')
        finally:
            SLOTS.release()
        self.reply(200, body, 'audio/wav')


def check():
    assert [number_words(n, 'en') for n in (0, 650)] == ['zero', 'six hundred fifty']
    assert number_words(625, 'hi') == 'छह सौ पच्चीस'
    assert number_words(625, 'kn') == 'ಆರುನೂರ ಇಪ್ಪತ್ತೈದು'
    assert len(HI) == 100
    for lang, text in (('en', 'Take Dolo 650 mg.'), ('hi', 'Dolo 650 mg लीजिए।'), ('kn', 'Dolo 650 mg ತಗೊಳ್ಳಿ.')):
        # Every brand and every number must be speakable.
        if lang not in MODELS:
            continue
        normalize(' '.join(LATIN) + ' 0 19 21 99 100 1000 99999 0.5 007', lang, MODELS[lang][1])
        assert len(synthesize(lang, text)) > 16000, lang
    for lang, text in (('kn', 'Ibuprofen ತಗೊಳ್ಳಿ'), ('hi', '5% लीजिए'), ('en', 'लीजिए'), ('en', '...')):
        if lang not in MODELS:
            continue
        try:
            normalize(text, lang, MODELS[lang][1])
        except Unspeakable:
            continue
        raise AssertionError((lang, text))
    print('check ok for', sorted(MODELS))


if __name__ == '__main__':
    for lang in LANGS:
        try:
            MODELS[lang] = load(lang)
        except Exception as error:
            print(f'WARNING: voice {lang} unavailable: {type(error).__name__}', file=sys.stderr, flush=True)
    if '--check' in sys.argv:
        check()
    else:
        ThreadingHTTPServer(('0.0.0.0', 5000), Handler).serve_forever()
