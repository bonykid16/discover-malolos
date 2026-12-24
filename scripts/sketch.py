"""Turns the old photographs into ink-and-wash drawings for the sketchbook.

Every line and wash is computed from the photograph itself; nothing is generated or added.
Reads src/data/sketches.json (which part of each photograph to draw), writes public/images/sketch/*.jpg
on white, to be multiplied onto the page. Needs numpy and opencv-python.

    python scripts/sketch.py [key ...]
"""
import json
import sys

import cv2
import numpy as np

W = 2200
PLAN = "src/data/sketches.json"


def noise(h, w, scale, seed):
    """Smooth noise from 0 to 1 whose blotches are about `scale` pixels wide."""
    r = np.random.default_rng(seed).random((int(h / scale) + 3, int(w / scale) + 3)).astype(np.float32)
    n = cv2.GaussianBlur(cv2.resize(r, (w, h), interpolation=cv2.INTER_CUBIC), (0, 0), scale / 4)
    return (n - n.min()) / (n.max() - n.min())


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def flow(g, spread):
    """Direction along the edges at every pixel, smoothed so neighbouring strokes agree."""
    gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3)
    a, b, c = (cv2.GaussianBlur(m, (0, 0), spread) for m in (gx * gx, gx * gy, gy * gy))
    angle = 0.5 * np.arctan2(2 * b, a - c) + np.pi / 2
    return np.cos(angle).astype(np.float32), np.sin(angle).astype(np.float32)


def ink(g, width, spread, reach, start, full):
    """Clean pen strokes, 0 to 1 (flow-based difference of Gaussians; Kang, Lee and Chui, 2007).

    Edges are measured across the stroke and then averaged along it, so a line stays thin and
    unbroken where the photograph is grainy.
    """
    h, w = g.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    tx, ty = flow(g, spread)
    look = lambda m, x, y: cv2.remap(m, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    n = int(np.ceil(width * 1.6 * 2.5))
    k = np.arange(-n, n + 1)
    bell = lambda s: np.exp(-(k**2) / (2 * s * s)) / np.exp(-(k**2) / (2 * s * s)).sum()
    across = sum(float(c) * look(g, xx - ty * i, yy + tx * i) for i, c in zip(k.tolist(), bell(width * 1.6) - bell(width)))
    across /= 0.3 + 0.9 * cv2.GaussianBlur(g, (0, 0), 12)  # keeps faces in shadow readable
    total, weight = across.copy(), 1.0
    for way in (1, -1):
        x, y, dx, dy = xx, yy, tx * way, ty * way
        for i in range(1, reach + 1):
            x, y = x + dx, y + dy
            nx, ny = look(tx, x, y), look(ty, x, y)
            turn = np.where(nx * dx + ny * dy < 0, -1, 1).astype(np.float32)
            dx, dy = nx * turn, ny * turn
            c = float(np.exp(-(i**2) / (2 * (reach / 2) ** 2)))
            total += c * look(across, x, y)
            weight += c
    return smooth(start, full, total / weight)


def draw(key, spec, seed):
    img = cv2.imread(f"public/images/{key}.jpg", cv2.IMREAD_GRAYSCALE)
    H0, W0 = img.shape
    x, y, w, h = spec["crop"]
    img = img[int(y * H0) : int((y + h) * H0), int(x * W0) : int((x + w) * W0)]
    small = img.shape[1] < 1000
    img = cv2.fastNlMeansDenoising(img, None, 14 if small else 7, 5, 15)
    H = round(W * img.shape[0] / img.shape[1])
    img = cv2.resize(img, (W, H), interpolation=cv2.INTER_CUBIC if small else cv2.INTER_AREA)
    img = cv2.createCLAHE(2.0, (6, 6)).apply(img)

    # An unsteady hand.
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx, dy = (noise(H, W, 46, seed + 1) - 0.5) * 9, (noise(H, W, 46, seed + 2) - 0.5) * 9
    wob = cv2.remap(img, xx + dx, yy + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    g = cv2.bilateralFilter(wob, 9, 26, 5).astype(np.float32) / 255
    fine = ink(g, 1.6 if small else 1.25, 3.0, 9, 0.010, 0.022)
    broad = ink(cv2.GaussianBlur(g, (0, 0), 1.2), 2.3 if small else 3.0, 5.0, 14, 0.034, 0.056)
    pressure = 0.82 + 0.18 * noise(H, W, 110, seed + 3)
    lines = np.maximum(fine, broad * 0.9) * pressure

    # Flat washes: a few tones with soft, slightly darker rims, as pigment dries.
    flat = wob
    for _ in range(4):
        flat = cv2.bilateralFilter(flat, 11, 34, 7)
    flat = cv2.medianBlur(flat, 7).astype(np.float32) / 255
    # The brush does not follow the pen exactly.
    flat = cv2.remap(flat, xx + dy * 1.1 + 2, yy + dx * 1.1 + 2, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    tone = 0.26 * np.clip(0.86 - flat, 0, 1)
    rim = np.zeros((H, W), np.float32)
    for level, weight in ((0.72, 0.11), (0.52, 0.12), (0.34, 0.13), (0.18, 0.13)):
        layer = smooth(level + 0.02, level - 0.02, flat)
        tone += weight * layer
        rim += weight * np.clip(layer - cv2.GaussianBlur(layer, (0, 0), 6), 0, 1)
    grain = cv2.GaussianBlur(np.random.default_rng(seed).random((H, W)).astype(np.float32), (0, 0), 1.1)
    grain = (grain - grain.mean()) / grain.std()
    pool = noise(H, W, 210, seed + 4)
    tone = np.clip(tone * (0.72 + 0.5 * pool) + rim * 0.45 + grain * 0.02 * (tone > 0.05), 0, 1)

    # Ochre in the light, umber in the middle, blue-grey in the shade: a fixed scale, not real colours.
    stops = np.array([0, 0.22, 0.5, 0.78, 1.0])
    rgb = np.array([[255, 255, 255], [243, 228, 200], [216, 190, 154], [158, 147, 140], [104, 104, 116]], np.float32)
    wash = np.stack([np.interp(tone, stops, rgb[:, c]) for c in range(3)], -1) / 255
    cool = smooth(0.42, 0.72, noise(H, W, 260, seed + 5))[..., None] * smooth(0.05, 0.4, tone)[..., None] * 0.6
    wash = wash * (1 - cool) + wash * np.array([0.86, 0.95, 1.12], np.float32) * cool

    # Cross-hatching where it is darkest.
    slant = np.sin((xx + yy * 0.8 + dx * 1.5) * 0.42)
    cross = np.sin((xx - yy * 0.9 + dy * 1.5) * 0.42)
    hatch = smooth(0.80, 0.93, slant) * smooth(0.36, 0.26, flat) * 0.6 + smooth(0.80, 0.93, cross) * smooth(0.18, 0.1, flat) * 0.6

    # The drawing trails off into bare paper; washes stop first, pen lines run a little further.
    edge = np.minimum(np.minimum(xx, W - xx) / W, np.minimum(yy, H - yy) / H * 0.8)
    ragged = (noise(H, W, 150, seed + 6) - 0.5) * 0.12 + (noise(H, W, 34, seed + 7) - 0.5) * 0.035
    wash_in = smooth(0.066, 0.080, edge + ragged)
    line_in = smooth(0.012, 0.10, edge + ragged * 0.7)
    brim = np.clip(wash_in - cv2.GaussianBlur(wash_in, (0, 0), 9), 0, 1) * 0.22

    out = 1 - (1 - np.clip(wash, 0, 1)) * wash_in[..., None]
    out *= 1 - brim[..., None] * np.array([0.35, 0.55, 0.8], np.float32)
    pen = np.clip(np.maximum(lines, hatch * pressure * wash_in), 0, 1) * line_in * 0.95
    out = out * (1 - pen[..., None]) + np.array([34, 27, 23], np.float32) / 255 * pen[..., None]
    path = "public" + spec["src"]
    cv2.imwrite(path, (np.clip(out, 0, 1)[..., ::-1] * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88, cv2.IMWRITE_JPEG_PROGRESSIVE, 1, cv2.IMWRITE_JPEG_OPTIMIZE, 1])
    print(key, (W, H))


if __name__ == "__main__":
    plan = json.load(open(PLAN, encoding="utf8"))
    for i, (key, spec) in enumerate(plan.items()):
        if len(sys.argv) < 2 or key in sys.argv[1:]:
            draw(key, spec, 100 * i + 7)
