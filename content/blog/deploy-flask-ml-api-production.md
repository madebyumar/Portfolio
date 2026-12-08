---
slug: deploy-flask-ml-api-production
title: "How to Deploy a Flask ML API to Production"
category: Python · ML
date: May 20, 2026
excerpt: Turn a machine learning model into a production Flask API — load the model once, validate input, serve with Gunicorn behind Nginx, containerize with Docker, secure it and monitor it.
tags: Python, Flask, Machine Learning, Docker, Deployment, API
meta_title: "Deploy a Flask ML Model API to Production (Step by Step)"
meta_description: Deploy a machine learning model as a Flask API in production: model loading, input validation, Gunicorn, Docker, Nginx, API keys and monitoring.
cover_img: /images/blog/deploy-flask-ml-api-production.svg
---
A model that works in a Jupyter notebook is not a product. To use it from a website, mobile app or a backend like Laravel, you need an API that's fast, safe and stays up. This is the setup I use to ship Python models behind a Flask API.

In short, to deploy a machine learning model with Flask: load the model once at startup, validate every input, serve it with Gunicorn (never the dev server), Dockerize the Flask ML API, put Nginx and HTTPS in front, require an API key, and add health checks, versioning and monitoring. The same steps apply to scikit-learn, XGBoost and PyTorch models, and most of them to FastAPI too.

## 1. Structure the project

```text
ml-api/
├── app.py
├── model/
│   └── model.joblib
├── requirements.txt
├── Dockerfile
└── tests/
```

Pin exact versions in `requirements.txt` — especially your ML library. A model saved with one scikit-learn version may not load, or may behave differently, with another.

## 2. Load the model once, not per request

Loading a model can take seconds and hundreds of MB of RAM. Do it at startup:

```python
# app.py
import os
import joblib
import numpy as np
from flask import Flask, jsonify, request

app = Flask(__name__)
MODEL = joblib.load(os.environ.get("MODEL_PATH", "model/model.joblib"))
API_KEY = os.environ["API_KEY"]
N_FEATURES = 8


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/predict")
def predict():
    if request.headers.get("X-API-Key") != API_KEY:
        return jsonify(error="unauthorized"), 401

    payload = request.get_json(silent=True) or {}
    features = payload.get("features")

    if (
        not isinstance(features, list)
        or len(features) != N_FEATURES
        or not all(isinstance(x, (int, float)) for x in features)
    ):
        return jsonify(error=f"'features' must be a list of {N_FEATURES} numbers"), 422

    x = np.array(features, dtype=float).reshape(1, -1)
    proba = MODEL.predict_proba(x)[0]
    label = int(np.argmax(proba))

    return jsonify(label=label, confidence=round(float(proba[label]), 4))
```

Key points: validate input strictly (bad input should be a `422`, never a `500`), return JSON errors, and expose a cheap `/health` endpoint for load balancers.

### Serve a PyTorch model as a REST API

Deep learning models follow the same rule: load once, then switch to inference mode. In a PyTorch version of `app.py`, save only the weights (`state_dict`) and rebuild the model class at startup instead of calling `joblib.load`:

```python
import torch
from model_def import Net  # your model class

torch.set_num_threads(1)  # one thread per Gunicorn worker avoids CPU oversubscription

MODEL = Net()
MODEL.load_state_dict(torch.load("model/weights.pt", map_location="cpu", weights_only=True))
MODEL.eval()


@app.post("/predict-tensor")
def predict_tensor():
    features = (request.get_json(silent=True) or {}).get("features")
    if not isinstance(features, list) or len(features) != N_FEATURES:
        return jsonify(error=f"'features' must be a list of {N_FEATURES} numbers"), 422

    x = torch.tensor([features], dtype=torch.float32)
    with torch.inference_mode():
        probs = torch.softmax(MODEL(x), dim=1)[0]

    label = int(probs.argmax())
    return jsonify(label=label, confidence=round(float(probs[label]), 4))
```

`weights_only=True` refuses to unpickle arbitrary objects, which closes the code-execution risk of loading untrusted files. For computer vision models such as YOLO, the input is an uploaded image instead of a feature list; the [YOLO custom training guide](/blog/train-yolo-custom-dataset-ultralytics) ends with exactly that export-and-serve step.

## 3. Never use the Flask dev server in production

`flask run` is single-threaded and not hardened. Use Gunicorn:

```bash
pip install gunicorn
gunicorn app:app --workers 2 --bind 0.0.0.0:8000 --timeout 120 --preload
```

- `--workers`: each worker is a separate process with its own copy of the model. Start with 2–4 and watch memory.
- `--preload` loads the app (and model) before forking, so workers share memory pages on Linux.
- `--timeout`: raise it if inference is slow, but slow inference is usually a sign to use a queue (below).

## 4. Dockerize the Flask ML API

```dockerfile
FROM python:3.12-slim

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN useradd -m appuser
USER appuser

EXPOSE 8000
CMD ["gunicorn", "app:app", "--workers", "2", "--bind", "0.0.0.0:8000", "--timeout", "120", "--preload"]
```

```bash
docker build -t ml-api .
docker run -d -p 8000:8000 -e API_KEY=change-me --restart unless-stopped ml-api
```

The image now runs identically on your laptop, a VPS, or a container platform (Render, Railway, Fly.io, Google Cloud Run, AWS ECS).

## 5. Flask, Gunicorn and Nginx in production

On a VPS, terminate HTTPS and limit request size with Nginx:

```nginx
server {
    listen 443 ssl;
    server_name ml.example.com;

    client_max_body_size 5m;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 120s;
    }
}
```

Get certificates with Certbot. Managed platforms handle HTTPS for you.

## 6. Security checklist

- Require an API key or a signed token on every prediction endpoint.
- Keep the API private if only your backend calls it (private network or firewall rules).
- Limit payload size and rate-limit requests (Nginx `limit_req` or Flask-Limiter).
- Never `pickle.load` / `joblib.load` files from users — unpickling can execute code.

## 7. Long-running inference: use a queue

If a prediction takes more than a few seconds (large images, video, LLMs), don't hold the HTTP request open. Accept the job, push it to a queue (Celery or RQ with Redis), return `202 Accepted` with a job ID, and let the client poll or receive a webhook.

## 8. Calling the API from Laravel or Node

From a Laravel app:

```php
$response = Http::withHeaders(['X-API-Key' => config('services.ml.key')])
    ->timeout(30)
    ->post(config('services.ml.url') . '/predict', ['features' => $features]);

$label = $response->throw()->json('label');
```

This is how I connect Python models — including [YOLO object detection](/blog/yolo-object-detection-guide) — to Laravel and MERN products. More on API design in [Laravel REST API best practices](/blog/laravel-rest-api-best-practices).

## 9. Health checks and model versioning

Split health into two endpoints:

- **Liveness** (`/health`): the process is up. Cheap, no model call.
- **Readiness** (`/ready`): the model is loaded and a tiny dummy prediction succeeds. Load balancers and Kubernetes should only send traffic once this passes.

```python
MODEL_VERSION = os.environ.get("MODEL_VERSION", "dev")

@app.get("/ready")
def ready():
    try:
        MODEL.predict_proba(np.zeros((1, N_FEATURES)))
    except Exception:
        return jsonify(status="not ready"), 503
    return {"status": "ready", "model_version": MODEL_VERSION}
```

Treat models like releases: store each trained artifact under a version (`models/2026-11-churn-v3/model.joblib`), pass the path and version in environment variables, and include `model_version` in every prediction response and log line. When a new model misbehaves, rolling back is a config change, and you can always tell which model produced which prediction. For Docker, add a `HEALTHCHECK` that calls `/health` with Python's `urllib`, since slim images don't include `curl`.

## 10. Load test before launch

Measure how many requests per second one container handles before real users find out. [Locust](https://locust.io/) lets you write the test in Python:

```python
# locustfile.py
from locust import HttpUser, task, between

class ApiUser(HttpUser):
    wait_time = between(0.5, 2)

    @task
    def predict(self):
        self.client.post(
            "/predict",
            json={"features": [0.1] * 8},
            headers={"X-API-Key": "change-me"},
        )
```

Run `locust -f locustfile.py --host http://localhost:8000`, ramp up users, and watch p95 latency, error rate and memory. Change one thing at a time (workers, threads, instance size) and re-run.

## 11. Monitor it

- Log every request with latency, model version and the predicted label (not raw personal data).
- Track error rates and p95 latency; alert on spikes.
- Watch the distribution of inputs and predictions over time — model drift shows up there before users complain.

## Flask vs FastAPI for ML

FastAPI is a strong alternative: Pydantic validates request bodies for you, you get interactive OpenAPI docs at `/docs`, and async endpoints suit I/O-heavy work such as calling an LLM API. Run it with Uvicorn workers (or Gunicorn managing Uvicorn workers) behind the same Nginx and Docker setup shown here. Flask stays simpler, has a huge ecosystem, and is perfectly good for synchronous, CPU-bound inference. For LLM-backed APIs that stream tokens, I usually reach for FastAPI; the [Python LLM chatbot tutorial](/blog/python-llm-chatbot-tutorial) shows a streaming FastAPI endpoint, and the [RAG chatbot tutorial](/blog/rag-chatbot-python-langchain-openai) deploys one as an API.

## FAQ

### How do I deploy a Flask app to production?

Run it under Gunicorn with several workers, put Nginx (or a managed platform's proxy) in front for HTTPS and request limits, package it in a Docker image with pinned dependencies, and add health checks, logging and monitoring. Never expose the built-in development server.

### Is Flask good for ML model serving?

Yes, for most teams. Flask is lightweight, well understood and easy to wrap around a model. At very high scale or for GPU-heavy models, dedicated inference servers such as NVIDIA Triton can be more efficient, but a well-configured Flask API covers a lot of ground.

### Why not use the Flask dev server in production?

`flask run` is built for local development: it isn't designed for concurrency, performance or security hardening, and the debugger must never be reachable from the internet. Gunicorn manages multiple worker processes, restarts crashed workers and handles timeouts.

### How do I load a model once at startup?

Load it at module level (outside any route function), so it happens when the worker starts. With Gunicorn's `--preload`, the model loads once before workers fork, and on Linux the workers share those memory pages until they modify them.

### Flask or FastAPI for ML APIs?

Both work. FastAPI gives you automatic request validation and OpenAPI docs and handles async I/O well; Flask is simpler and very widely known. For CPU-bound inference, the deployment setup (workers, queues, hardware) matters more than the framework.

### How many Gunicorn workers should I use?

Start with 2–4 and measure. Each worker holds a copy of the model in memory, so RAM is usually the limit before CPU.

### Do I need a GPU to serve a model?

Not for most classic ML models (scikit-learn, XGBoost). Deep learning models with high traffic or real-time video benefit from a GPU, or from exporting to ONNX for faster CPU inference.

Need a model turned into a reliable API? [Hire me](/hire).
