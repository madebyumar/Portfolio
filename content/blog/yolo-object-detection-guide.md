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

**What is YOLO object detection?** YOLO is a family of neural networks that find objects in an image or video frame and return, for each one, a bounding box, a class label (person, phone, car) and a confidence score, fast enough to run on live video.

## How YOLO works (briefly)

Older detectors scanned an image in many passes. YOLO looks at the whole image once and predicts **bounding boxes, class labels and confidence scores** in a single forward pass of a neural network. That single pass is why it's fast enough for live video on a laptop GPU, and even on CPU with small models.

Under the hood, a backbone network extracts features at several scales, a "neck" combines them so both small and large objects are visible, and a detection head predicts boxes and classes. Classic YOLO versions then run non-maximum suppression (NMS) to remove duplicate boxes for the same object; newer versions can skip that step.

Model sizes trade speed for accuracy: `n` (nano), `s`, `m`, `l`, `x`. Start with nano or small; move up only if accuracy isn't enough.

## Which YOLO version should you use?

The [Ultralytics model docs](https://docs.ultralytics.com/models/) list many generations. The ones that matter for a new project in late 2026:

- **YOLO26** (released January 2026): the newest Ultralytics model and their recommended starting point. It has an optional NMS-free end-to-end mode and is designed for faster CPU and edge inference.
- **YOLO11**: the mature, widely deployed previous generation. A safe choice if your pipeline or tutorials already use it.
- **YOLOv8**: still everywhere in tutorials ("YOLOv8 tutorial" is a very common search) and production code. The API is the same, so everything here works with `yolov8n.pt` too.
- **YOLOv5 and older**: only for maintaining existing systems.

Because the Ultralytics Python API is shared across versions, switching is usually just a different weights file.

## YOLO vs SSD vs Faster R-CNN

- **YOLO**: one-stage, real-time, simple to train and deploy with Ultralytics. The default for most practical projects.
- **SSD**: also one-stage and fast, popular on older mobile pipelines, but generally behind modern YOLO versions in accuracy at similar speed.
- **Faster R-CNN**: two-stage (propose regions, then classify them). Historically strong on small objects and accuracy, but much slower and heavier to deploy, so it's mostly used in research or offline processing.
- **Transformer detectors (RT-DETR and others)**: competitive accuracy, increasingly fast, worth testing when YOLO plateaus.

## 1. Install Ultralytics

The `ultralytics` package is the most practical way to use modern YOLO models in Python:

```bash
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install ultralytics
```

If you have an NVIDIA GPU, install the CUDA build of PyTorch first (from pytorch.org), then `ultralytics`.

## 2. Ultralytics YOLO inference in Python with a pretrained model

Pretrained weights detect the 80 COCO classes (people, cars, phones, laptops, animals and more). The examples use YOLO26; `yolo11n.pt` or `yolov8n.pt` work the same way.

```python
from ultralytics import YOLO

model = YOLO("yolo26n.pt")          # downloads weights on first run
results = model("street.jpg", conf=0.4)

for box in results[0].boxes:
    cls_name = model.names[int(box.cls)]
    x1, y1, x2, y2 = box.xyxy[0].tolist()
    print(f"{cls_name} {float(box.conf):.2f} at ({x1:.0f}, {y1:.0f}, {x2:.0f}, {y2:.0f})")

results[0].save("street_annotated.jpg")
```

`conf=0.4` drops low-confidence detections. Tune it per project: lower catches more objects but adds false positives.

## 3. YOLO real-time detection from a webcam or video

```python
from ultralytics import YOLO

model = YOLO("yolo26n.pt")

# source=0 is the default webcam; use a file path or RTSP URL for cameras
for result in model(source=0, stream=True, conf=0.4):
    people = sum(1 for c in result.boxes.cls if model.names[int(c)] == "person")
    print("people in frame:", people)
```

`stream=True` returns a generator, so long videos don't fill your RAM. To follow objects across frames (counting, dwell time), use `model.track(source=..., persist=True)`, which assigns an ID to each object.

### With OpenCV for your own display and logic

When you need control over each frame (drawing, alerts, saving clips), read frames with OpenCV and pass them to the model:

```python
import cv2
from ultralytics import YOLO

model = YOLO("yolo26n.pt")
cap = cv2.VideoCapture(0)  # or "rtsp://user:pass@camera-ip/stream"

while cap.isOpened():
    ok, frame = cap.read()
    if not ok:
        break

    result = model(frame, conf=0.4, verbose=False)[0]
    cv2.imshow("YOLO", result.plot())  # frame with boxes drawn

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()
```

## 4. Train YOLO on a custom dataset

Pretrained classes rarely match a real business problem — you'll want to detect *your* objects: defects, products on shelves, specific behaviors. This is the condensed version; the full walkthrough (labeling tools, data.yaml, epochs and imgsz, reading mAP) is in [train YOLO on a custom dataset with Ultralytics](/blog/train-yolo-custom-dataset-ultralytics).

### Collect and label images (YOLO annotation format)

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

model = YOLO("yolo26s.pt")   # start from pretrained weights (transfer learning)
model.train(data="data.yaml", epochs=100, imgsz=640, batch=16, patience=20)
```

Or from the command line: `yolo detect train data=data.yaml model=yolo26s.pt epochs=100 imgsz=640`. Training results and the best weights land in `runs/detect/train/weights/best.pt`.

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
# model.export(format="tflite")    # Android, Raspberry Pi and other edge devices
# model.export(format="coreml")    # iPhone, iPad and Mac apps
```

### YOLO on a Raspberry Pi or other edge devices

For a Raspberry Pi, use a nano model, export to a lightweight format (NCNN, TFLite or ONNX), lower the input size (`imgsz=320` or `416`) and process every few frames. Expect a handful of frames per second rather than real-time video; for more, add an AI accelerator or move to a Jetson. Always measure on the real device, because laptop numbers don't transfer.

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

For a worked example of these ideas, including how false positives were handled, read [how I built a YOLO exam cheating detection system](/blog/yolo-exam-cheating-detection-system).

## Common YOLO failure modes (and fixes)

- **Great validation mAP, poor results on site**: the training images don't match the deployment camera. Add images from the real camera, lighting and angle.
- **Small objects missed**: increase `imgsz` (for example 960 or 1280), move the camera closer, or tile large images.
- **Two classes constantly confused**: check the labels first (inconsistent labelling is common), then add more examples of the hard cases.
- **False alarms on look-alikes**: add "background" images containing the look-alikes with no labels.
- **Boxes flicker between frames**: use tracking plus a confirmation window instead of reacting to single frames.
- **Slow on CPU**: use a smaller model, export to ONNX or OpenVINO, reduce `imgsz` and skip frames.

## FAQ

### What is YOLO object detection?

YOLO ("You Only Look Once") is a family of real-time object detection models. Given an image or video frame, it returns a bounding box, class label and confidence score for every object it recognizes, in a single pass of the network.

### How does YOLO work?

A convolutional backbone extracts features from the whole image, a neck combines features at different scales, and a head predicts boxes and classes for all objects at once. Overlapping duplicate boxes are removed with non-maximum suppression, or skipped entirely in NMS-free models such as YOLO26's end-to-end mode.

### Which YOLO version is best?

For new projects, start with the latest Ultralytics release (YOLO26 at the time of writing) in the nano or small size; YOLO11 is a stable alternative. Move to medium or large only if validation metrics show you need more accuracy and your hardware can handle it.

### How many images do I need to train YOLO?

For a simple, consistent setting, a few hundred labeled images per class can work well with transfer learning. Varied or subtle objects need more. Quality and consistency of labels matter more than raw count.

### Can YOLO run on CPU?

Yes. Small models exported to ONNX or OpenVINO run on ordinary CPUs; expect lower frame rates than on a GPU. Processing every few frames and lowering the input size make CPU deployment practical for many monitoring tasks.

Building a computer vision system? [I design and deploy YOLO-based solutions](/hire). If you're comparing candidates, [how to hire an AI engineer](/blog/how-to-hire-an-ai-engineer) lists what to ask.
