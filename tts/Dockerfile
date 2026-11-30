# Offline TTS: sherpa-onnx + Meta MMS-TTS VITS models (CC-BY-NC 4.0). Models are fetched at build time only.
FROM python:3.12-slim@sha256:5b5fe805d367f8f5a359ded6ab2652b7f9a206453ee6ee789c0045ba6ec15016

COPY requirements.txt /tmp/
RUN pip install --no-cache-dir --require-hashes --retries 10 --timeout 60 -r /tmp/requirements.txt

ARG MODELS=https://huggingface.co/willwade/mms-tts-multilingual-models-onnx/resolve/4f49fc254f11ddb0e35fbf25b6e48b04463a6779
ADD --chmod=755 --checksum=sha256:9644cfa46c5802c4c2c8196f91eedc0cd54d46527bbc32589ebaf967ed07591f ${MODELS}/kan/model.onnx /models/kn/model.onnx
ADD --chmod=755 --checksum=sha256:a4a44037f7492c9e5b69a4483250e54af9a2d528bd4e19de95a21ff0c5e82a8a ${MODELS}/kan/tokens.txt /models/kn/tokens.txt
ADD --chmod=755 --checksum=sha256:c44b4179e7ff0da4d76eac3929fc1dbd67c51f02da8fca083c445e17450c3f75 ${MODELS}/hin/model.onnx /models/hi/model.onnx
ADD --chmod=755 --checksum=sha256:aa9abf8320da4ca80b153c51e2d3b6b52cb41e930ccc16dec570e70726ab3dd6 ${MODELS}/hin/tokens.txt /models/hi/tokens.txt
ADD --chmod=755 --checksum=sha256:409bafdb550948dc5c0b216e21b341732ef3cefead8008b512b034f1bdb27132 ${MODELS}/eng/model.onnx /models/en/model.onnx
ADD --chmod=755 --checksum=sha256:dff08580748be688d9112d62d6352422c56d372dfe34b24ea3f66fa1b75cfaa9 ${MODELS}/eng/tokens.txt /models/en/tokens.txt

WORKDIR /app
COPY server.py .
USER 65534:65534
# Fails the build if any model cannot speak or text normalisation regresses.
RUN ["python", "server.py", "--check"]
CMD ["python", "server.py"]
