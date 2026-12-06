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

## 3. Never use the Flask dev server in production

`flask run` is single-threaded and not hardened. Use Gunicorn:

```bash
pip install gunicorn
gunicorn app:app --workers 2 --bind 0.0.0.0:8000 --timeout 120 --preload
```

- `--workers`: each worker is a separate process with its own copy of the model. Start with 2–4 and watch memory.
- `--preload` loads the app (and model) before forking, so workers share memory pages on Linux.
- `--timeout`: raise it if inference is slow, but slow inference is usually a sign to use a queue (below).

## 4. Containerize with Docker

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

## 5. Put Nginx (or a managed proxy) in front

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

## 9. Monitor it

- Log every request with latency and the predicted label (not raw personal data).
- Track error rates and p95 latency; alert on spikes.
- Watch the distribution of inputs and predictions over time — model drift shows up there before users complain.

## Frequently asked questions

### Flask or FastAPI for ML APIs?

Both work. FastAPI gives you automatic request validation and OpenAPI docs and handles async I/O well; Flask is simpler and very widely known. For CPU-bound inference, the deployment setup (workers, queues, hardware) matters more than the framework.

### How many Gunicorn workers should I use?

Start with 2–4 and measure. Each worker holds a copy of the model in memory, so RAM is usually the limit before CPU.

### Do I need a GPU to serve a model?

Not for most classic ML models (scikit-learn, XGBoost). Deep learning models with high traffic or real-time video benefit from a GPU, or from exporting to ONNX for faster CPU inference.

Need a model turned into a reliable API? [Hire me](/hire).
