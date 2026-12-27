# /// script
# dependencies = ["numpy", "pillow"]
# ///
"""Hues of a photo in 10 degree OKLCH bins, a starting point for a theme: uv run tools/measure.py photo.jpg

For each hue: its share of the photo in percent, the chroma its most colorful 5% reach, and their median color.
"""
import json
import sys
import numpy as np
from PIL import Image

MIN_CHROMA, MIN_LIGHTNESS = 0.012, 0.25  # under these a hue is noise


def oklch(rgb):
    v = rgb / 255
    lin = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    lms = np.cbrt(lin @ np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]]).T)
    lab = lms @ np.array([[0.2104542553, 0.793617785, -0.0040720468], [1.9779984951, -2.428592205, 0.4505937099], [0.0259040371, 0.7827717662, -0.808675766]]).T
    return lab[:, 0], np.hypot(lab[:, 1], lab[:, 2]), np.degrees(np.arctan2(lab[:, 2], lab[:, 1])) % 360


image = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float)
pixels = image.reshape(-1, 3)
l, c, h = oklch(pixels)
bins = []
for lo in range(0, 360, 10):
    mask = (h >= lo) & (h < lo + 10) & (c > MIN_CHROMA) & (l > MIN_LIGHTNESS)
    if mask.sum() < len(pixels) * 0.0004:
        continue
    top = np.quantile(c[mask], 0.95)
    rgb = np.median(pixels[mask & (c >= top)], 0).astype(int)
    bins.append({"hue": lo, "share": round(100 * mask.mean(), 2), "chroma": round(float(top), 3), "hex": "#%02x%02x%02x" % tuple(rgb)})
print(json.dumps(bins, indent=1))
