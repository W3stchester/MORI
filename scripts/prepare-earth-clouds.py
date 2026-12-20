from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

root = Path(__file__).resolve().parents[1] / "src" / "assets"
size = (4096, 2048)
with Image.open(root / "earth-cloud-source.jpg") as composite:
    obs = np.asarray(composite.convert("RGB").resize(size, Image.Resampling.LANCZOS), dtype=np.float32) / 255
with Image.open(root / "earth-cloudless-source.jpg") as clear:
    base = np.asarray(clear.convert("RGB").resize(size, Image.Resampling.BICUBIC), dtype=np.float32) / 255
white = np.array([.96, .98, 1.0], dtype=np.float32)
contrast = white - base
strength = np.sum((obs - base) * contrast, axis=-1) / np.maximum(.035, np.sum(contrast ** 2, axis=-1))
opacity = np.clip((strength - .035) * 1.12, 0, .94)
opacity *= np.clip(np.max(obs - base, axis=-1) * 12, 0, 1)
alpha = Image.fromarray((opacity * 255).astype("uint8"), "L").filter(ImageFilter.GaussianBlur(.36))
output = Image.new("RGBA", size, (235, 240, 247, 255))
output.putalpha(alpha)
output.save(root / "earth-clouds-real.png", optimize=True)
