---
slug: yolo-exam-cheating-detection-system
title: "Exam Cheating Detection with Computer Vision: Building a YOLO System"
category: Computer Vision · YOLO
date: December 7, 2026
excerpt: How to build exam cheating detection with computer vision. YOLO model choice, dataset, a real-time OpenCV pipeline, cutting false positives, edge hardware, and ethics.
tags: YOLO, Computer Vision, AI Proctoring, OpenCV, Python
meta_title: "Exam Cheating Detection with Computer Vision (YOLO)"
meta_description: "Build exam cheating detection with computer vision: YOLO model choice, dataset design, a real-time OpenCV pipeline, fewer false positives and privacy rules."
cover_img: /images/blog/yolo-exam-cheating-detection-system.svg
---
Exam cheating detection with computer vision works by running an object detector such as YOLO on classroom or webcam video to find prohibited items (phones, smartwatches, earbuds) and suspicious actions such as passing paper. Each detection then goes through time-based rules that turn single-frame hits into reviewable events. The model only flags moments. A human invigilator decides what actually happened.

My final year project, [Real-Time Exam Cheating Detection](/project/exam-cheating-detection), is a system of this kind. It's a YOLO-based pipeline that looks for mobile phones, smartwatches, earpods and paper switching. It works on live monitoring, recorded video and webcam-based online exams, and runs on hardware from a GPU workstation down to a Raspberry Pi. This post isn't a write-up of that project's results. It's a technical guide to how you would design and build a system like it, including the parts that matter beyond the model: false positives, hardware and ethics.

## Problem and constraints

Before choosing a model, write down the constraints. For exam proctoring they usually look like this:

- **Who watches?** One invigilator for a whole hall can't see every desk. The system's job is to point their attention at the right moment, not to replace them.
- **What's prohibited?** Make a concrete list. Devices (phones, smartwatches, wireless earbuds) are visible objects and suit object detection. Behaviours (passing notes, swapping answer sheets) happen over time and are harder.
- **Which cameras?** A fixed classroom camera sees many students at low resolution. A laptop webcam in an online exam sees one student up close. These are different problems and need different training data.
- **What hardware?** Many institutions can't buy a GPU server per room. Supporting a low-cost device such as a Raspberry Pi changes your model size and frame rate budget.
- **Real-time or after the fact?** Live alerts need low latency. Reviewing recorded video can use a bigger model and run overnight.

My project's own framing was that manual invigilation misses subtle cheating and that existing tools need expensive hardware. That's why low-cost hardware support was a requirement from the start, not an afterthought.

## Model choice

A single-stage detector is the natural fit, and YOLO is the practical default. It detects every object in a frame in one forward pass, so it keeps up with live video on modest hardware. The [Ultralytics](https://docs.ultralytics.com/models/yolo26/) package gives you training, tracking and export in one place.

How I'd choose:

- **Nano model (`yolo26n`) for edge devices** and many streams per GPU. Small objects such as earbuds are hard for any model, but nano trained at a higher input size is often a better trade than a large model at low resolution.
- **Small or medium for recorded-video review** on a GPU, where latency doesn't matter.
- **Object detection for devices, plus temporal logic for actions.** "Paper switching" isn't one object. You can train a class for the moment a sheet is between two desks, then confirm it over several frames. Full action-recognition models exist, but they need more data and compute, and a detector plus rules is often enough.

Don't use face recognition to identify students. You don't need identity to flag a desk. Adding it raises privacy risk and, in some places, legal risk (see the ethics section).

## Dataset

The dataset decides how well the system works far more than the architecture does. Public datasets of phones and watches help with pretraining, but they're mostly product photos taken close up. Exam footage looks nothing like that: small objects, steep camera angles, hands covering devices, harsh fluorescent light.

### What to collect

- **Staged sessions in real rooms**, with volunteers who have given informed consent, using the same cameras and mounting positions you'll deploy.
- **Every class in realistic poses**: a phone under the desk, a smartwatch on a wrist that's writing, an earbud partly covered by hair.
- **Lookalikes as negatives**: calculators, erasers, pencil cases, wired hearing aids, ordinary wristwatches if those are allowed. These cause most false alarms.
- **Normal exam behaviour** with no cheating at all, so the model learns that leaning, stretching and looking up are background.

### Labeling rules

Write the rules before anyone labels. For example: "label `phone` only when at least part of the screen or body is visible" and "label `paper_pass` only on frames where the sheet is between two desks". Split train and validation **by recording session, not by frame**. Neighbouring frames are near-duplicates, and mixing them across splits inflates your metrics. The full labeling and training workflow is in [train YOLO on a custom dataset](/blog/train-yolo-custom-dataset-ultralytics).

## Pipeline

A working system is more than `model.predict()`. Here is the shape I'd use:

1. **Capture** frames from an RTSP camera, a video file or a webcam with OpenCV.
2. **Detect and track** with YOLO, so each object keeps an ID across frames.
3. **Confirm over time**: raise an event only when the same tracked object appears in enough recent frames.
4. **Save evidence**: a short clip or snapshot with the box drawn on it, plus a timestamp and camera ID.
5. **Review**: an invigilator sees the queue of events and marks each as confirmed or dismissed.

The code below handles steps 1–4 and works with all three input types. Pass `0` for a webcam, a file path for recorded video, or an `rtsp://` URL for a classroom camera.

```python
# proctor.py
import json
import sys
import time
from collections import defaultdict, deque
from pathlib import Path

import cv2
from ultralytics import YOLO

MODEL_PATH = "weights/best.pt"          # your trained model (or an exported .onnx / _ncnn_model)
WATCH = {"phone", "smartwatch", "earbuds", "paper_pass"}
CONF = 0.45                             # tune per class on your own validation footage
WINDOW = 15                             # frames to look back over
MIN_HITS = 10                           # hits within WINDOW needed to raise an event
COOLDOWN_S = 30                         # don't re-alert the same track for this long

OUT = Path("events")
OUT.mkdir(exist_ok=True)


def main(source):
    model = YOLO(MODEL_PATH)
    history = defaultdict(lambda: deque(maxlen=WINDOW))   # track_id -> recent hit flags
    last_alert = {}                                        # track_id -> timestamp

    for result in model.track(source=source, stream=True, persist=True, conf=CONF, verbose=False):
        frame = result.orig_img
        seen = set()

        if result.boxes.id is not None:
            for box, tid, cls in zip(result.boxes.xyxy, result.boxes.id, result.boxes.cls):
                name = model.names[int(cls)]
                if name not in WATCH:
                    continue
                tid = int(tid)
                seen.add(tid)
                history[tid].append(1)

                hits = sum(history[tid])
                now = time.time()
                if hits >= MIN_HITS and now - last_alert.get(tid, 0) > COOLDOWN_S:
                    last_alert[tid] = now
                    save_event(frame, box.tolist(), name, tid, now)

        for tid in list(history):
            if tid not in seen:
                history[tid].append(0)          # decay tracks that disappeared


def save_event(frame, box, name, tid, ts):
    x1, y1, x2, y2 = map(int, box)
    snap = frame.copy()
    cv2.rectangle(snap, (x1, y1), (x2, y2), (0, 0, 255), 2)
    cv2.putText(snap, f"{name} #{tid}", (x1, max(y1 - 8, 12)), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)

    stem = f"{int(ts)}_{name}_{tid}"
    cv2.imwrite(str(OUT / f"{stem}.jpg"), snap)
    with open(OUT / "events.jsonl", "a", encoding="utf-8") as f:
        f.write(json.dumps({"ts": ts, "label": name, "track_id": tid, "box": [x1, y1, x2, y2],
                            "snapshot": f"{stem}.jpg", "status": "pending_review"}) + "\n")
    print(f"[event] {name} track {tid}")


if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else "0"
    main(int(arg) if arg.isdigit() else arg)
```

Run it with `python proctor.py exam_room.mp4`, `python proctor.py 0` or `python proctor.py rtsp://user:pass@camera/stream`. Each confirmed event becomes a line in `events/events.jsonl` with a snapshot. A small web dashboard (Flask, FastAPI or Laravel) can read that file or a database table and show invigilators a review queue. The steps in [deploying a Flask ML API to production](/blog/deploy-flask-ml-api-production) apply if you serve the model or the dashboard over HTTP.

### Running on low-cost hardware

For a Raspberry Pi, Ultralytics recommends exporting to **NCNN**, which is optimized for ARM CPUs ([Raspberry Pi guide](https://docs.ultralytics.com/guides/raspberry-pi/)):

```python
from ultralytics import YOLO

YOLO("weights/best.pt").export(format="ncnn", imgsz=640)
# then set MODEL_PATH = "weights/best_ncnn_model" in proctor.py
```

On a Pi you'll process fewer frames per second than on a GPU. Cheating isn't a single-frame event, so that's usually fine: lower `WINDOW` and `MIN_HITS` to match your real frame rate, and skip frames if needed. On a GPU workstation, one process can handle several camera streams.

## Results and false positives

I won't quote accuracy numbers here, because any single figure depends entirely on the dataset, cameras and room it was measured in. What I can describe is how to measure and reduce errors honestly in your own setup.

### Measure the right thing

- **Per-class precision and recall** on footage from rooms and sessions the model never saw in training.
- **Event-level numbers**, not just frame-level mAP. Invigilators care about "how many alerts per exam were real", not about boxes.
- **False alerts per hour of normal exam.** This decides whether staff trust the system or turn it off.

### Reduce false positives

- **Temporal confirmation** (the `WINDOW` / `MIN_HITS` logic above) removes most single-frame flickers.
- **Per-class thresholds.** Earbuds are small and easily confused with other things, so they may need a higher confidence than phones.
- **Hard negative mining.** Collect every false alert during pilots, label the frames correctly (often as background), and retrain.
- **Zones.** Ignore the invigilator's desk, doorways and the wall clock area with polygon masks.
- **Human review, always.** The output is "please look at desk 14 at 10:32", never "student X cheated".

## Lessons: ethics, privacy and law

A cheating detector watches people in a stressful situation, and its mistakes can affect someone's education. Build these in from day one:

- **Notice and consent.** Tell students in advance that AI-assisted monitoring is used, what it looks for and who reviews the results.
- **No automated penalties.** Every flag needs a human decision and a way for the student to respond.
- **Data minimization.** Store short evidence clips for flagged events, not entire recordings, and delete them on a fixed schedule. Don't run face recognition or identity matching unless there is a clear legal basis.
- **No emotion or "suspicion" scoring.** Detect objects and concrete actions. Inferring emotions or intent is unreliable, and the EU AI Act prohibits emotion recognition in education settings ([Article 5](https://artificialintelligenceact.eu/article/5/)).
- **Regulation.** The EU AI Act lists AI systems for monitoring and detecting prohibited behaviour of students during tests as **high-risk** ([Annex III, point 3(d)](https://artificialintelligenceact.eu/annex/3/)). That brings obligations on risk management, data quality, human oversight and documentation. Check the rules where your institution operates, too.
- **Fairness checks.** Test error rates across lighting conditions, skin tones, head coverings and assistive devices, so the system doesn't flag some groups more than others.
- **Security.** Camera streams and evidence clips are sensitive. Keep them on a private network, encrypt them at rest, and log who views them.

For the fundamentals of running YOLO models, see [YOLO object detection: a practical guide](/blog/yolo-object-detection-guide).

## FAQ

### Can AI detect cheating in exams?

AI can reliably flag visible signals such as phones, smartwatches, earbuds or paper passing between desks, especially with cameras and training data that match the room. It can't know intent. A phone on a desk might be switched off and allowed. So AI should flag moments for a human invigilator to review, not decide outcomes.

### Is AI proctoring accurate?

It depends on the cameras, lighting, training data and how errors are measured, so headline accuracy figures rarely transfer from one setting to another. Judge a system by per-class precision and recall and by false alerts per exam hour, measured on your own unseen footage. Temporal confirmation and human review matter as much as the model.

### Can YOLO detect a phone during an exam?

Yes. Phones are a standard object class, and a YOLO model fine-tuned on footage from your own exam rooms can find them even when partly hidden. Small or covered devices need higher input resolution, varied examples and hard negatives such as calculators.

### Does online exam proctoring AI need a GPU?

Not necessarily. A nano YOLO model exported to ONNX or NCNN can run on a normal laptop CPU or a Raspberry Pi at a lower frame rate. Cheating events last several seconds, so you can process fewer frames per second and still catch them.

### Is AI exam monitoring legal?

It depends on the jurisdiction and how you deploy it. In the EU, AI systems that monitor students for prohibited behaviour during tests are classed as high-risk under the AI Act, which means human oversight, documentation and data-quality obligations. Get legal advice before you deploy, and be transparent with students.

Want a computer vision system like this built for your institution or product, with privacy designed in? [Hire me](/hire) and let's scope it.
