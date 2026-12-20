from pathlib import Path

import numpy as np
from PIL import Image


def hash_cell(xx, yy, zz):
    value = (xx * 0x9E3779B1) ^ (yy * 0x85EBCA77) ^ (zz * 0xC2B2AE3D)
    value = (value ^ (value >> 16)) * 0x45D9F3B
    value = (value ^ (value >> 16)) & 0xFFFF
    return value.astype(np.float32) / 65535


def noise(xx, yy, zz):
    base_x, base_y, base_z = [np.floor(axis).astype(np.int64) for axis in (xx, yy, zz)]
    delta_x, delta_y, delta_z = [axis - base for axis, base in zip((xx, yy, zz), (base_x, base_y, base_z))]
    factors = [delta * delta * (3 - 2 * delta) for delta in (delta_x, delta_y, delta_z)]
    result = np.zeros_like(xx, dtype=np.float32)
    for dx in range(2):
        for dy in range(2):
            for dz in range(2):
                weight = (factors[0] if dx else 1 - factors[0]) * (factors[1] if dy else 1 - factors[1]) * (factors[2] if dz else 1 - factors[2])
                result += (hash_cell(base_x + dx, base_y + dy, base_z + dz) * weight).astype(np.float32)
    return result


def smooth(minimum, maximum, value):
    fraction = np.clip((value - minimum) / (maximum - minimum), 0, 1)
    return fraction * fraction * (3 - 2 * fraction)


width, height = 2048, 1024
phi = (np.arange(width, dtype=np.float32) + .5) * (2 * np.pi / width)
pixels = np.empty((height, width, 3), dtype=np.uint8)
for row in range(0, height, 64):
    theta = (np.arange(row, min(row + 64, height), dtype=np.float32)[:, None] + .5) * (np.pi / height)
    xx = -np.sin(theta) * np.cos(phi)
    yy = np.broadcast_to(np.cos(theta), xx.shape)
    zz = np.sin(theta) * np.sin(phi)
    warp_x = noise(xx * 6 + 7, yy * 6 + 13, zz * 6 + 17)
    warp_y = noise(xx * 6 + 23, yy * 6 + 29, zz * 6 + 31)
    warp_z = noise(xx * 6 + 37, yy * 6 + 41, zz * 6 + 43)
    broad = noise(xx * 9 + warp_x * 2.8, yy * 9 + warp_y * 2.8, zz * 9 + warp_z * 2.8)
    middle = noise(xx * 22 + warp_z * 3, yy * 22 + warp_x * 3, zz * 22 + warp_y * 3)
    fine = noise(xx * 76 + warp_x * 4, yy * 76 + warp_y * 4, zz * 76 + warp_z * 4)
    grain = noise(xx * 204 + warp_z * 3, yy * 204 + warp_x * 3, zz * 204 + warp_y * 3)
    ridge = 1 - np.abs(2 * middle - 1)
    texture = .45 * broad + .33 * middle + .16 * fine + .06 * grain
    magnetic_latitude = (xx * .40 + yy * .91 + zz * .08) / np.sqrt(.40**2 + .91**2 + .08**2)
    magnetic_theta = np.arccos(np.clip(np.abs(magnetic_latitude), 0, 1))
    hotspot = np.exp(-(magnetic_theta / (.23 + .06 * broad)) ** 2)
    polar_haze = np.exp(-(magnetic_theta / .53) ** 2)
    temperature = .38 + .85 * texture + .19 * smooth(.25, .78, fine) + .075 * ridge**9
    polar_heat = hotspot * (.92 + .31 * smooth(-.17, .17, magnetic_latitude)) * (.72 + .46 * middle)
    pixels[row:row + len(xx), :, 0] = np.round(np.clip((temperature + .16 * polar_haze + polar_heat) / 2.1, 0, 1) * 255).astype(np.uint8)
    pixels[row:row + len(xx), :, 1] = np.round(np.clip(.4 * middle + .38 * fine + .22 * grain, 0, 1) * 255).astype(np.uint8)
    pixels[row:row + len(xx), :, 2] = np.round(np.clip(hotspot, 0, 1) * 255).astype(np.uint8)

destination = Path(__file__).resolve().parents[1] / 'src' / 'assets' / 'neutron-surface.png'
destination.parent.mkdir(exist_ok=True)
Image.fromarray(pixels, 'RGB').save(destination, optimize=True)
print('Generated neutron-surface.png')
