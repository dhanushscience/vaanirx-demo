# Offline TTS: sherpa-onnx + Meta MMS-TTS VITS models (CC-BY-NC 4.0). Models are fetched at build time only.
# No download step may fail the build: `docker compose up` must always start the app.
FROM python:3.12-slim@sha256:5b5fe805d367f8f5a359ded6ab2652b7f9a206453ee6ee789c0045ba6ec15016

COPY requirements.txt /tmp/
RUN pip install --no-cache-dir --require-hashes --retries 3 --timeout 30 -r /tmp/requirements.txt \
    || echo "WARNING: voice runtime not installed. The app works without it."

# Override MODELS or BUDGET (seconds) with --build-arg to test or to allow a slow network more time.
ARG MODELS
ARG BUDGET=240
WORKDIR /app
COPY fetch.py .
RUN python fetch.py
COPY server.py .
USER 65534:65534
# Reports a broken voice or normalisation regression in the build log without blocking start-up.
RUN python server.py --check || echo "WARNING: voice self-check failed."
CMD ["python", "server.py"]
