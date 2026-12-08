---
slug: train-yolo-custom-dataset-ultralytics
title: "Train YOLO on a Custom Dataset with Ultralytics (Step by Step)"
category: Computer Vision · YOLO
date: December 7, 2026
excerpt: Train YOLO on a custom dataset with Ultralytics, step by step. Pick a model, label images, write data.yaml, train, read mAP and export to ONNX or NCNN.
tags: YOLO, Ultralytics, Computer Vision, Python, Object Detection
meta_title: "Train YOLO on a Custom Dataset with Ultralytics (2026)"
meta_description: "Train YOLO on a custom dataset with Ultralytics: label images, write data.yaml, pick epochs and imgsz, read mAP, then export the model to ONNX or NCNN."
cover_img: /images/blog/train-yolo-custom-dataset-ultralytics.svg
---
To train YOLO on a custom dataset, you label your images in YOLO format (one `.txt` file per image with normalized boxes), describe the folders and class names in a `data.yaml` file, and call `model.train()` from the `ultralytics` Python package, starting from pretrained weights. Most of the work goes into the data: images that match your real camera conditions and consistent labels matter more than which model or settings you pick.

This guide covers the whole process: choosing a model, collecting and labeling data, laying out the dataset, training, reading the metrics, and exporting the model for deployment. If you've never run YOLO before, read [YOLO object detection: a practical guide](/blog/yolo-object-detection-guide) first, then come back here.

## Choose a model version

The `ultralytics` package loads several YOLO generations with the same API. At the time of writing, **YOLO26** is the current release in the [Ultralytics docs](https://docs.ultralytics.com/models/yolo26/). It comes in five sizes (`n`, `s`, `m`, `l`, `x`) and covers detection, segmentation, pose, classification and oriented boxes. A lot of older tutorials still say "YOLOv8 custom training", but the steps are the same: you only change the weights file name (`yolov8n.pt`, `yolo11n.pt`, `yolo26n.pt`).

How I pick a size:

- **`n` (nano)**: CPU, Raspberry Pi, or many camera streams on one GPU. Start here.
- **`s` / `m`**: a GPU server where accuracy matters more than raw frame rate.
- **`l` / `x`**: offline batch processing, or when small and medium models clearly plateau.

Always start from **pretrained weights** (`yolo26n.pt`), not from a blank architecture (`yolo26n.yaml`). Pretrained weights already know edges, shapes and textures from COCO, so you need far fewer images and epochs.

One licensing note: Ultralytics code and models are published under AGPL-3.0, with an Enterprise license for closed-source commercial use. Check which applies before you ship the model inside a paid product.

## Collect and label data

### How many images do you need?

The Ultralytics training tips recommend about **1,500 images and 10,000 labeled instances per class** for best results ([tips for best training results](https://docs.ultralytics.com/yolov5/tutorials/tips_for_best_training_results/)). That's a target for production quality, not a minimum to get started. A few hundred well-chosen images per class usually tells you whether the idea works. After that, you add data where the model fails.

What matters more than the raw count:

- **Match the deployment environment.** Same camera angle, lighting, distance and resolution. A thousand stock photos of phones won't teach the model to find a phone half-hidden under a desk in a grainy CCTV frame.
- **Label every instance.** If an image has three phones and you box two, you're teaching the model that the third one is background. Partial labels hurt more than missing images.
- **Add background images.** Include frames with none of your objects. The same Ultralytics page suggests roughly 0–10% background images to cut false positives. They don't need a label file.
- **Cover the hard cases.** Partly hidden objects, motion blur, night shots, and lookalikes such as a black wallet next to a black phone.

### Which labeling tool should you use?

Any tool that exports **YOLO format** works:

- **CVAT**: open source, good for teams and video (it interpolates boxes between frames).
- **Label Studio**: open source and flexible. It also handles text and audio if your project mixes data types.
- **Roboflow**: hosted, quick to start, with built-in augmentation and dataset versioning.

Write a short labeling guide before anyone starts: what counts as each class, how tight the boxes should be, and what to do with objects that are cut off at the image edge. Consistent labels beat more labels.

## YOLO dataset format and data.yaml

Each image gets a matching `.txt` label file with one line per object:

```text
# class x_center y_center width height   (all normalized 0–1)
0 0.512 0.430 0.120 0.210
2 0.250 0.780 0.090 0.150
```

Class IDs start at `0`. Coordinates are fractions of the image width and height, so the same label works at any resolution. The folders look like this:

```text
datasets/gadgets/
├── images/
│   ├── train/   img_0001.jpg ...
│   └── val/
└── labels/
    ├── train/   img_0001.txt ...
    └── val/
```

Ultralytics finds each label by replacing `images` with `labels` in the image path, so the file names must match exactly.

### Split into train and validation

If your labeling tool exported a single folder, this script makes a reproducible 80/20 split:

```python
# split_dataset.py
import random
import shutil
from pathlib import Path

SRC = Path("export")            # contains images/ and labels/ from your labeling tool
DST = Path("datasets/gadgets")
VAL_RATIO = 0.2
random.seed(42)

images = sorted(p for p in (SRC / "images").iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png"})
random.shuffle(images)
n_val = int(len(images) * VAL_RATIO)

for i, img in enumerate(images):
    split = "val" if i < n_val else "train"
    (DST / "images" / split).mkdir(parents=True, exist_ok=True)
    (DST / "labels" / split).mkdir(parents=True, exist_ok=True)
    shutil.copy2(img, DST / "images" / split / img.name)
    label = SRC / "labels" / f"{img.stem}.txt"
    if label.exists():          # background images have no label file
        shutil.copy2(label, DST / "labels" / split / label.name)

print(f"train: {len(images) - n_val}, val: {n_val}")
```

If your images are frames from videos, **split by video, not by frame**. Neighbouring frames are almost identical, so a random frame split leaks near-duplicates into validation and makes your metrics look much better than they really are.

### Write data.yaml

```yaml
# datasets/gadgets/data.yaml
path: /absolute/path/to/datasets/gadgets
train: images/train
val: images/val
test:            # optional: images/test

names:
  0: phone
  1: smartwatch
  2: earbuds
```

The `names` order must match the class IDs in your label files. The full spec is in the [Ultralytics detection dataset docs](https://docs.ultralytics.com/datasets/detect/). If your labels are in COCO JSON, `ultralytics.data.converter.convert_coco` converts them.

## Train YOLO on your custom dataset

Install the package in a fresh virtual environment (Python 3.12 works well). On an NVIDIA machine, install the CUDA build of PyTorch from pytorch.org first.

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -U ultralytics
```

Then train:

```python
# train.py
from ultralytics import YOLO

if __name__ == "__main__":          # required on Windows because data loaders use worker processes
    model = YOLO("yolo26n.pt")      # pretrained weights, downloaded on first run

    model.train(
        data="datasets/gadgets/data.yaml",
        epochs=100,
        imgsz=640,
        batch=-1,                   # auto batch size based on GPU memory
        patience=30,                # stop if validation mAP hasn't improved for 30 epochs
        device=0,                   # GPU 0; use "cpu" or "mps" (Apple Silicon) otherwise
        workers=8,
        project="runs/gadgets",
        name="yolo26n-640",
        seed=42,
    )
    print("Saved to:", model.trainer.save_dir)
```

The same run from the command line:

```bash
yolo detect train data=datasets/gadgets/data.yaml model=yolo26n.pt epochs=100 imgsz=640 batch=-1 patience=30 device=0
```

### Choosing epochs, imgsz and batch

- **`epochs`**: 100 is a sensible first run. With `patience` set, training stops early once validation mAP stalls, so a higher number costs little. Small datasets often need more epochs, large ones fewer.
- **`imgsz`**: 640 is the default. Raise it to 960 or 1280 when your objects are small in the frame (a phone across a classroom). That costs memory and speed, so you deploy at the same size you trained at.
- **`batch`**: `-1` lets Ultralytics pick a size that fits your GPU. On CPU, set a small fixed number such as 8.

The [train mode reference](https://docs.ultralytics.com/modes/train/) lists every argument, including augmentation settings. The defaults are good. I only change augmentation when I see a specific failure, for example turning off horizontal flips (`fliplr=0.0`) when left and right mean different things.

### Resume an interrupted run

If the machine reboots or your cloud GPU session ends, resume from `last.pt` instead of starting over:

```python
from ultralytics import YOLO

model = YOLO("runs/gadgets/yolo26n-640/weights/last.pt")
model.train(resume=True)
```

`resume` only continues an interrupted run. A run that stopped early because of `patience` counts as finished. To keep training it, start a new run from `best.pt`.

### How long does training take?

It depends on the number of images, `imgsz`, model size and hardware. A few thousand images with a nano model at 640 on a modern NVIDIA GPU is usually a coffee break to an afternoon. The same job on a laptop CPU can take a day or more. If you have no GPU, a free or paid cloud notebook is often faster than waiting on a CPU. Run a short test first (`epochs=3`) to check your labels and paths before you commit hours of compute.

## Validate metrics (mAP)

Every run folder contains `results.png`, a confusion matrix, PR curves and `train_batch*.jpg` mosaics. **Open the mosaics first.** If the boxes are in the wrong place or have the wrong class, you have a label or conversion bug, and no amount of training will fix it.

Then evaluate the best checkpoint:

```python
# evaluate.py
from ultralytics import YOLO

if __name__ == "__main__":
    model = YOLO("runs/gadgets/yolo26n-640/weights/best.pt")
    metrics = model.val(data="datasets/gadgets/data.yaml", split="val", imgsz=640)

    print(f"mAP50-95: {metrics.box.map:.3f}")
    print(f"mAP50:    {metrics.box.map50:.3f}")
    for idx, class_map in zip(metrics.box.ap_class_index, metrics.box.maps[metrics.box.ap_class_index]):
        print(f"{model.names[int(idx)]:<12} {class_map:.3f}")
```

How to read the numbers:

- **mAP50**: did the model find the object with a box that overlaps the true box by at least 50%? It's a forgiving measure, good for "is it there or not".
- **mAP50-95**: the average across stricter overlap thresholds. Use it when exact box placement matters, such as measuring or cropping.
- **Precision vs recall**: low precision means false alarms; low recall means missed objects. Your use case decides which one hurts more.
- **Per-class mAP** shows the weak classes. A weak class usually needs more or better-labeled examples, not a bigger model.

Before you trust any metric, test on footage the model has never seen: a different day, room or camera. Validation scores on frames from the same videos as training are optimistic.

## Export and deploy

Test the model on new images first:

```python
from ultralytics import YOLO

model = YOLO("runs/gadgets/yolo26n-640/weights/best.pt")
for r in model.predict("test_images/", conf=0.4, stream=True):
    print(r.path, [(model.names[int(c)], round(float(s), 2)) for c, s in zip(r.boxes.cls, r.boxes.conf)])
```

Then export to the format your target hardware runs fastest:

```python
from ultralytics import YOLO

model = YOLO("runs/gadgets/yolo26n-640/weights/best.pt")
model.export(format="onnx", imgsz=640)   # portable; good on x86 CPUs and servers
model.export(format="ncnn", imgsz=640)   # ARM devices such as Raspberry Pi
```

Other targets include `openvino` (Intel CPUs), `engine` (TensorRT on NVIDIA GPUs and Jetson) and `coreml` (Apple). Exported models load with the same API, for example `YOLO("best.onnx")`, so the rest of your code doesn't change. The [export docs](https://docs.ultralytics.com/modes/export/) cover quantization options. Check the arguments there, because they have changed between releases.

To serve the model to a web or mobile app, wrap it in an HTTP API. The steps in [deploying a Flask ML API to production](/blog/deploy-flask-ml-api-production) apply directly: load the model once at startup, accept an image upload, and return JSON boxes.

## Common mistakes

- **Class IDs out of order** between your labeling tool's export and `data.yaml`. Boxes look right but carry the wrong names.
- **Label files that don't match image names** (`IMG_01.JPG` vs `img_01.txt`). Ultralytics warns about missing labels at startup, so read the log.
- **Training at 640 and deploying at 320** to "make it faster". Small objects vanish. Retrain at the size you plan to use.
- **Chasing mAP on a leaky validation set.** Split by video or session.
- **Never retraining.** Save the frames where the model is wrong in production, label them and add them to the next round. That loop is how a prototype turns into something reliable.

A real example of this workflow is my [exam cheating detection project](/project/exam-cheating-detection), which detects phones, smartwatches and earbuds in exam footage. I explain how to build that kind of system in [building a YOLO exam cheating detection system](/blog/yolo-exam-cheating-detection-system).

## FAQ

### How many images do I need to train YOLO on a custom dataset?

Ultralytics recommends about 1,500 images and 10,000 labeled instances per class for best results. You can test an idea with a few hundred images per class, as long as they come from the same conditions you'll deploy in. Then add images where the model fails rather than random new ones.

### Which labeling tool is best for YOLO?

CVAT, Label Studio and Roboflow all export YOLO format. CVAT is strong for video and team labeling, Label Studio is flexible and open source, and Roboflow is the fastest to set up as a hosted service. Choose the one your team will use consistently, and write labeling rules before you start.

### How long does YOLO training take?

It depends on dataset size, image size, model size and hardware. A nano model on a few thousand images trains in minutes to hours on a modern NVIDIA GPU and much longer on a CPU. Use `patience` for early stopping, and do a short test run first.

### Is YOLOv8 custom training different from YOLO11 or YOLO26?

The workflow is the same: the same dataset format, `data.yaml` and `model.train()` call. You change only the weights file name. Newer generations usually give better speed-to-accuracy trade-offs, so new projects should start with the current release.

### Can I train YOLO without a GPU?

Yes. Set `device="cpu"` and use a nano model with a modest image size. It works for small datasets and quick experiments, but it's slow for serious training. A cloud notebook with a GPU is usually faster.

Need a custom detector trained on your own footage and deployed to your hardware? [Hire me](/hire) and I'll take it from labeling plan to a production API.
