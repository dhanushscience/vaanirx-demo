"""Download the voice models at build time. Never fails the build: a missing voice is just unavailable."""
import hashlib
import os
import sys
import time
import urllib.request

BASE = os.environ.get('MODELS') or (
    'https://huggingface.co/willwade/mms-tts-multilingual-models-onnx/resolve/4f49fc254f11ddb0e35fbf25b6e48b04463a6779')
BUDGET = float(os.environ.get('BUDGET', 240))  # seconds for all downloads together

FILES = {  # language: (remote folder, {file: sha256})
    'kn': ('kan', {'model.onnx': '9644cfa46c5802c4c2c8196f91eedc0cd54d46527bbc32589ebaf967ed07591f',
                   'tokens.txt': 'a4a44037f7492c9e5b69a4483250e54af9a2d528bd4e19de95a21ff0c5e82a8a'}),
    'hi': ('hin', {'model.onnx': 'c44b4179e7ff0da4d76eac3929fc1dbd67c51f02da8fca083c445e17450c3f75',
                   'tokens.txt': 'aa9abf8320da4ca80b153c51e2d3b6b52cb41e930ccc16dec570e70726ab3dd6'}),
    'en': ('eng', {'model.onnx': '409bafdb550948dc5c0b216e21b341732ef3cefead8008b512b034f1bdb27132',
                   'tokens.txt': 'dff08580748be688d9112d62d6352422c56d372dfe34b24ea3f66fa1b75cfaa9'}),
}


def fetch(url, path, sha256, deadline):
    digest = hashlib.sha256()
    with urllib.request.urlopen(url, timeout=20) as response, open(path + '.part', 'wb') as out:
        while chunk := response.read1(1 << 20):
            if time.monotonic() > deadline:
                raise TimeoutError('download budget used up')
            digest.update(chunk)
            out.write(chunk)
    if digest.hexdigest() != sha256:
        raise ValueError('checksum mismatch')
    os.replace(path + '.part', path)


def main(root='/models'):
    deadline = time.monotonic() + BUDGET
    for lang, (folder, files) in FILES.items():
        target = f'{root}/{lang}'
        os.makedirs(target, exist_ok=True)
        try:
            for name, sha256 in files.items():
                if time.monotonic() > deadline:
                    raise TimeoutError('download budget used up')
                fetch(f'{BASE}/{folder}/{name}', f'{target}/{name}', sha256, deadline)
            print(f'voice {lang}: downloaded', flush=True)
        except Exception as error:  # any failure only disables this voice
            for name in os.listdir(target):
                os.remove(f'{target}/{name}')
            print(f'WARNING: voice {lang} not downloaded ({error}). The app works without it.', file=sys.stderr, flush=True)


if __name__ == '__main__':
    main()
