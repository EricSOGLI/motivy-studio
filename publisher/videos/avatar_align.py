#!/usr/bin/env python3
"""Prepare pixel-aligned transparent 3D avatar sprites and optional 30fps vocal envelope.

Usage:
  python publisher/videos/avatar_align.py \
    --closed base.jpg --ah mouth_ah.jpg --oh mouth_oh.jpg --ee mouth_ee.jpg \
    [--shock shock.jpg] [--audio track.wav] \
    --out publisher/videos/assets/avatar_roger
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Cut out and align 3D avatar lip-sync sprites.")
    parser.add_argument("--closed", required=True, help="Base portrait image (closed mouth)")
    parser.add_argument("--ah", help="Wide open AH mouth variant")
    parser.add_argument("--oh", help="Rounded OH mouth variant")
    parser.add_argument("--ee", help="Wide smile EE/AY mouth variant")
    parser.add_argument("--shock", help="Optional shocked expression variant")
    parser.add_argument("--audio", help="Optional WAV/MP3 track to extract 30fps vocal envelope JSON")
    parser.add_argument("--out", required=True, help="Output directory for PNG sprites")
    parser.add_argument("--model", default="isnet-general-use", help="rembg model name")
    return parser.parse_args()


def load_rgba_cutout(path: Path, session) -> tuple[np.ndarray, np.ndarray]:
    bgr = cv2.imread(str(path))
    if bgr is None:
        raise FileNotFoundError(f"Cannot read image: {path}")
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    rgba = np.array(remove(Image.fromarray(rgb), session=session))
    return bgr, rgba


def align_mouth_variants(base_bgr: np.ndarray, base_rgba: np.ndarray, variants: dict[str, Path], out_dir: Path) -> list[str]:
    h, w = base_bgr.shape[:2]
    base_gray = cv2.cvtColor(base_bgr, cv2.COLOR_BGR2GRAY)
    # Upper face / glasses ROI keeps global framing locked to 0.1px
    roi_y0, roi_y1 = int(h * 0.12), int(h * 0.26)
    roi_x0, roi_x1 = int(w * 0.32), int(w * 0.68)

    # Soft feathered elliptical mask covering lower face / mouth / jaw
    cy, cx = int(h * 0.295), int(w * 0.50)
    ry, rx = int(h * 0.075), int(w * 0.11)
    yy, xx = np.ogrid[:h, :w]
    dist = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    mask = np.clip(1.0 - np.clip((dist - 0.55) / 0.45, 0.0, 1.0), 0.0, 1.0).astype(np.float32)
    mask = cv2.GaussianBlur(mask, (31, 31), 0)

    saved = ["closed"]
    for key, src_path in variants.items():
        src_bgr = cv2.imread(str(src_path))
        if src_bgr is None:
            raise FileNotFoundError(f"Cannot read variant '{key}': {src_path}")
        if src_bgr.shape[:2] != (h, w):
            src_bgr = cv2.resize(src_bgr, (w, h), interpolation=cv2.INTER_LANCZOS4)

        src_gray = cv2.cvtColor(src_bgr, cv2.COLOR_BGR2GRAY)
        warp = np.eye(2, 3, dtype=np.float32)
        try:
            cv2.findTransformECC(
                base_gray[roi_y0:roi_y1, roi_x0:roi_x1],
                src_gray[roi_y0:roi_y1, roi_x0:roi_x1],
                warp,
                cv2.MOTION_TRANSLATION,
            )
            dx, dy = float(warp[0, 2]), float(warp[1, 2])
        except cv2.error:
            dx, dy = 0.0, 0.0

        aligned_bgr = cv2.warpAffine(
            src_bgr,
            np.array([[1, 0, dx], [0, 1, dy]], dtype=np.float32),
            (w, h),
            flags=cv2.INTER_LINEAR + cv2.WARP_INVERSE_MAP,
        )
        aligned_rgb = cv2.cvtColor(aligned_bgr, cv2.COLOR_BGR2RGB).astype(np.float32)

        comp = base_rgba.astype(np.float32)
        comp[:, :, :3] = comp[:, :, :3] * (1.0 - mask[:, :, None]) + aligned_rgb * mask[:, :, None]
        Image.fromarray(np.clip(comp, 0, 255).astype(np.uint8)).save(out_dir / f"roger_{key}.png")
        print(f"[avatar_align] {key}: shift=({dx:.2f}, {dy:.2f}) -> roger_{key}.png")
        saved.append(key)
    return saved


def save_preview_grid(out_dir: Path, keys: list[str]) -> None:
    tiles = []
    for k in keys:
        im = Image.open(out_dir / f"roger_{k}.png").convert("RGBA").resize((300, 400))
        bg = Image.new("RGBA", (300, 400), (20, 24, 34, 255))
        bg.alpha_composite(im)
        tiles.append(bg.convert("RGB"))
    grid = Image.new("RGB", (300 * len(tiles), 400))
    for i, tile in enumerate(tiles):
        grid.paste(tile, (i * 300, 0))
    preview = out_dir / "_apercu_avatar.jpg"
    grid.save(preview, quality=90)
    print(f"[avatar_align] preview -> {preview}")


def extract_vocal_envelope(audio_path: Path, out_dir: Path) -> None:
    import librosa

    y, sr = librosa.load(str(audio_path), sr=16000)
    dur = float(len(y) / sr)
    spec = np.abs(librosa.stft(y, n_fft=512, hop_length=256))
    freqs = librosa.fft_frequencies(sr=sr, n_fft=512)
    mask = (freqs >= 220) & (freqs <= 3200)
    env = spec[mask, :].mean(axis=0)
    env = (env - env.min()) / (env.max() - env.min() + 1e-8)
    times = librosa.frames_to_time(np.arange(len(env)), sr=sr, hop_length=256)
    step_t = np.arange(0.0, dur, 1.0 / 30.0)
    vals = np.interp(step_t, times, env)
    out_json = out_dir / "vocal_env.json"
    out_json.write_text(
        json.dumps({"fps": 30, "duration": round(dur, 3), "env": [round(float(v), 3) for v in vals]}),
        encoding="utf-8",
    )
    print(f"[avatar_align] vocal envelope ({len(vals)} frames) -> {out_json}")


def main() -> None:
    args = parse_args()
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    session = new_session(args.model)

    base_bgr, base_rgba = load_rgba_cutout(Path(args.closed), session)
    Image.fromarray(base_rgba).save(out_dir / "roger_closed.png")

    variants = {k: Path(v) for k, v in (("ah", args.ah), ("oh", args.oh), ("ee", args.ee)) if v}
    keys = align_mouth_variants(base_bgr, base_rgba, variants, out_dir)

    if args.shock:
        _, shock_rgba = load_rgba_cutout(Path(args.shock), session)
        Image.fromarray(shock_rgba).save(out_dir / "roger_shock.png")
        keys.append("shock")

    save_preview_grid(out_dir, keys)
    if args.audio:
        extract_vocal_envelope(Path(args.audio), out_dir)


if __name__ == "__main__":
    main()
