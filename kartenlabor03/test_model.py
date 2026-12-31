"""Regression checks for the packaged LGL extract. Run with python test_model.py."""
from pathlib import Path
import numpy as np

path = Path(__file__).with_name('rettigheim.bin')
count, walls, roofs = np.fromfile(path, dtype='<u4', count=3)
assert (count, walls, roofs) == (2899, 48301, 19300)
values = np.fromfile(path, dtype='<f4', offset=12)
assert np.isfinite(values).all()
terrain = values[:62500]
assert np.allclose([terrain.min(), terrain.max()], [126.12547, 200.078125])
faces = values[62500:].reshape(int(walls + roofs), 10)
points = faces[:, 1:].reshape(-1, 3, 3)
assert abs(points[:, :, [0, 2]]).max() <= 999.5
heights = points[:, :, 1] - faces[:, :1]
assert heights.min() >= 0 and heights.max() > 15
roof_slopes = np.ptp(heights[walls:], axis=1)
assert (roof_slopes > 1).any() and (roof_slopes == 0).any()
print('OK', count, 'Gebäude,', len(terrain), 'Geländepunkte')
