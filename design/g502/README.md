# G502 HERO visual study

Open [G502-HERO.blend](G502-HERO.blend) in Blender 4.5 or later to edit the mouse, materials, lights or orthographic cameras. The scene uses millimetres. It is an illustration for Control Deck, with approximate proportions and a stylized inlay. Do not use it as manufacturing geometry.

The model was built from original meshes and curves using the Logitech [top](https://resource.logitech.com/w_500,b_white/content/dam/gaming/en/non-braid/hyjal-g502-hero/g502-hero-gallery-2-nb.png) and [side](https://resource.logitech.com/w_500,b_white/content/dam/gaming/en/non-braid/hyjal-g502-hero/g502-hero-gallery-3-nb.png) photos as visual references. The photographs are not included.

## Rebuild

The source generator [build.py](build.py) recreates the scene, both transparent Cycles renders and projected control outlines from scratch. Save manual edits under a different filename before rebuilding. Run from the repository root with Python 3.11 and the official Blender Python module.

```sh
uv run --python 3.11 --with bpy==4.5.18 design/g502/build.py
```

Blender can store the home directory in its file browser state. When preparing a shared scene, use a temporary home for the Blender process and inspect the decompressed file for local paths.

Set `DRAFT=1` for two lower resolution PNG previews in /tmp without replacing the scene or production assets. For a single render, set `G502_VIEW=side` or `G502_VIEW=top`. If camera or geometry changes affect both views, regenerate both.

## Editor

The app loads the two 1800 × 1260 WebP files and [projection data](../../src/assets/g502/projection.json) locally. The top view exposes the 11 assignments in the existing profile order. Thumb side focuses on buttons 4 through 8. The mechanical wheel lock is decorative. The LED overlay uses the local profile color. The Blender scene and Python runtime stay outside the desktop package.
