"""Builds store-ready IAP icons into store-icons/{android,ios}/<product_id>.png
Play: 1:1, 512-1080 px -> 1024x1024. App Store: exactly 1024x1024. Both: opaque RGB PNG (no alpha), centered on the app's dark background."""
import os
from PIL import Image

SRC = {
    'gold_t1': 'assets/gold_t1.png',
    'gold_t2': 'assets/gold_t2.png',
    'gold_t3': 'assets/gold_t3.png',
    'tickets_t1': 'assets/avatars/tickets_t1_bag.png',
    'tickets_t2': 'assets/avatars/tickets_t2_horde.png',
    'tickets_t3': 'assets/avatars/tickets_t3_ocean.png',
    'unlimited_maps': 'assets/avatars/unlimited_maps.png',
    'mythic_chest_1': 'assets/avatars/mythic_closed.png',
    'conqueror': 'assets/avatars/conqueror.png',
}
BG = (10, 10, 26)   # #0a0a1a, the app background
SIZE = 1024
FILL = 0.9          # artwork takes 90% of the canvas, rest is margin

for store in ('android', 'ios'):
    os.makedirs(f'store-icons/{store}', exist_ok=True)
for pid, path in SRC.items():
    im = Image.open(path).convert('RGBA')
    im = im.crop(im.getbbox())                        # trim transparent padding
    scale = SIZE * FILL / max(im.size)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    canvas = Image.new('RGB', (SIZE, SIZE), BG)
    canvas.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2), im)
    for store in ('android', 'ios'):
        canvas.save(f'store-icons/{store}/{pid}.png')
    print(pid, canvas.size)
