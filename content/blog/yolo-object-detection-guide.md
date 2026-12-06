---
slug: yolo-object-detection-guide
title: "YOLO Object Detection: A Practical Guide for Developers"
category: AI · Computer Vision
date: June 5, 2026
excerpt: A practical YOLO object detection guide — run a pretrained model in Python, label and train on your own dataset, read the metrics, process video in real time and deploy on CPU or GPU.
tags: YOLO, Computer Vision, Python, AI, Object Detection, Ultralytics
meta_title: "YOLO Object Detection in Python: Practical Guide (2026)"
meta_description: YOLO object detection in Python with Ultralytics: run pretrained models, train on a custom dataset, read mAP, process live video and deploy.
cover_img: /images/blog/yolo-object-detection-guide.svg
---
YOLO ("You Only Look Once") is the go-to family of models for real-time object detection. I've used it in production for things like [exam cheating detection](/project/exam-cheating-detection) from classroom video. This guide takes you from your first detection to a trained custom model running in real time.

## How YOLO works (briefly)

Older detectors scanned an image in many passes. YOLO looks at the whole image once and predicts **bounding boxes, class labels and confidence scores** in a single forward pass of a neural network. That single pass is why it's fast enough for live video on a laptop GPU, and even on CPU with small models.

Model sizes trade speed for accuracy: `n` (nano), `s`, `m`, `l`, `x`. Start with nano or small; move up only if accuracy isn't enough.

## 1. Install Ultralytics

The `ultralytics` package is the most practical way to use modern YOLO models in Python:

```bash
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install ultralytics
```

If you have an NVIDIA GPU, install the CUDA build of PyTorch first (from pytorch.org), then `ultralytics`.

## 2. Detect objects with a pretrained model

Pretrained weights detect the 80 COCO classes (people, cars, phones, laptops, animals and more). The examples use YOLO11; swap in the newest weights from the Ultralytics docs when they change.

```python
from ultralytics import YOLO

model = YOLO("yolo11n.pt")          # downloads weights on first run
results = model("street.jpg", conf=0.4)

for box in results[0].boxes:
    cls_name = model.names[int(box.cls)]
    x1, y1, x2, y2 = box.xyxy[0].tolist()
    print(f"{cls_name} {float(box.conf):.2f} at ({x1:.0f}, {y1:.0f}, {x2:.0f}, {y2:.0f})")

results[0].save("street_annotated.jpg")
```

`conf=0.4` drops low-confidence detections. Tune it per project: lower catches more objects but adds false positives.

## 3. Real-time detection from a webcam or video

```python
from ultralytics import YOLO

model = YOLO("yolo11n.pt")

# source=0 is the default webcam; use a file path or RTSP URL for cameras
for result in model(source=0, stream=True, conf=0.4):
    people = sum(1 for c in result.boxes.cls if model.names[int(c)] == "person")
    print("people in frame:", people)
```

`stream=True` returns a generator, so long videos don't fill your RAM. To follow objects across frames (counting, dwell time), use `model.track(source=..., persist=True)`, which assigns an ID to each object.

## 4. Train YOLO on your own dataset

Pretrained classes rarely match a real business problem — you'll want to detect *your* objects: defects, products on shelves, specific behaviors.

### Collect and label images

- Gather a few hundred images per class from the **same conditions you'll deploy in** (camera angle, lighting, resolution). This matters more than anything else.
- Label with a tool such as CVAT, Label Studio or Roboflow, exporting in **YOLO format**: one `.txt` per image, one line per box: `class x_center y_center width height` (normalized 0–1).
- Split roughly 80% train / 20% validation, and include images with **no** objects so the model learns what to ignore.

### Describe the dataset

```yaml
# data.yaml
path: datasets/shelf
train: images/train
val: images/val
names:
  0: product
  1: price_tag
  2: empty_slot
```

### Train

```python
from ultralytics import YOLO

model = YOLO("yolo11s.pt")   # start from pretrained weights (transfer learning)
model.train(data="data.yaml", epochs=100, imgsz=640, batch=16, patience=20)
```

Or from the command line: `yolo detect train data=data.yaml model=yolo11s.pt epochs=100 imgsz=640`. Training results and the best weights land in `runs/detect/train/weights/best.pt`.

## 5. Read the metrics

- **Precision** — of the boxes the model predicted, how many were right. Low precision means false alarms.
- **Recall** — of the real objects, how many the model found. Low recall means misses.
- **mAP50** — mean average precision at 50% box overlap; a good headline number.
- **mAP50-95** — stricter, averaged over overlap thresholds; tells you how tight the boxes are.

Look at the confusion matrix and the validation images in the run folder. Most accuracy problems are data problems: too few examples of a class, inconsistent labels, or training images that don't match the deployment camera.

## 6. Deploy

### Export for speed

```python
model = YOLO("runs/detect/train/weights/best.pt")
model.export(format="onnx")        # CPU / cross-platform
# model.export(format="engine")    # TensorRT on NVIDIA GPUs
# model.export(format="openvino")  # Intel CPUs
```

### Serve it as an API

Wrap the model in a small web service and call it from your app — for example a Laravel or Node backend sending frames or images to a Python service. I cover that pattern in [deploying a Flask ML API to production](/blog/deploy-flask-ml-api-production).

### Choosing hardware

- **CPU**: nano/small models on ONNX or OpenVINO handle several frames per second — fine for periodic snapshots.
- **NVIDIA GPU / Jetson**: needed for multiple live camera streams at full frame rate.
- Process every Nth frame when you don't need every frame; it's the cheapest speed-up there is.

## Practical tips from production projects

- Fix the camera position first; a stable viewpoint makes everything easier.
- Add a short "confirmation window" (e.g. the object must appear in 5 of 10 frames) to cut false alerts.
- Log low-confidence frames and add them to the next training round.
- Be careful with privacy: blur faces or store only detections, not raw video, when you can.

## Frequently asked questions

### Which YOLO model should I use?

Start with the latest Ultralytics nano or small model. Move to medium or large only if validation metrics show you need more accuracy and your hardware can handle it.

### How many images do I need to train YOLO?

For a simple, consistent setting, a few hundred labeled images per class can work well with transfer learning. Varied or subtle objects need more. Quality and consistency of labels matter more than raw count.

### Can YOLO run without a GPU?

Yes. Small models exported to ONNX or OpenVINO run on ordinary CPUs; expect lower frame rates than on a GPU.

Building a computer vision system? [I design and deploy YOLO-based solutions](/hire).
