import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

from video_pipeline.audio_engine import (
    FFMPEG,
    build_module_audio_and_timeline,
    mix_final_audio,
    write_subtitles,
)
from video_pipeline.compositor import render_video_variant

SCRATCH_WORK = Path(tempfile.gettempdir()) / "omnitool_video_work"

MODULES = {
    "pdf_sign_tutorial": {
        "title": "How to E-Sign Any PDF",
        "subtitle": "Draw or Type Cursive Signatures Offline",
        "url": "omnitool.worldsneed.com/tool/pdf-editor-suite",
        "engine": "kokoro",
        "voice": "am_michael",
        "speed": 1.07,
        "steps": [
            {
                "id": "01_open_studio",
                "tts_text": "Need to sign a PDF contract without uploading it to a random website? Open Search in OmniTool Hub, type sign PDF, and launch PDF Editor Studio.",
                "display_text": "Need to sign a PDF contract without uploading it to a random website? Open Search in OmniTool Hub, type sign PDF, and launch PDF Editor Studio.",
                "pre_delay_s": 0.18,
                "post_delay_s": 0.30,
            },
            {
                "id": "02_load_contract",
                "tts_text": "Drop in your contract, and everything renders right inside your browser memory. Notice Elena's signature is already here, and our line on the right is waiting.",
                "display_text": "Drop in your contract, and everything renders right inside your browser memory. Notice Elena's signature is already here, and our line on the right is waiting.",
                "pre_delay_s": 0.15,
                "post_delay_s": 0.30,
            },
            {
                "id": "03_draw_and_type",
                "tts_text": "You can draw freehand in black, blue, or red ink — or switch to Type, enter your name, and pick the cursive style that fits best.",
                "display_text": "You can draw freehand in black, blue, or red ink — or switch to Type, enter your name, and pick the cursive style that fits best.",
                "pre_delay_s": 0.15,
                "post_delay_s": 0.28,
            },
            {
                "id": "04_place_and_sign",
                "tts_text": "Next, check your stamp scale, click right on the signature line to position it, and adjust placement if needed. Once it looks right, hit Sign and Download PDF.",
                "display_text": "Next, check your stamp scale, click right on the signature line to position it, and adjust placement if needed. Once it looks right, hit Sign & Download PDF.",
                "pre_delay_s": 0.15,
                "post_delay_s": 0.35,
            },
            {
                "id": "05_verify_pdf",
                "tts_text": "Let's open the downloaded PDF to double-check our work. Right there at the bottom, your cursive signature is cleanly embedded on the signature line — ready to send with zero watermarks.",
                "display_text": "Let's open the downloaded PDF to double-check our work. Right there at the bottom, your cursive signature is cleanly embedded on the signature line — ready to send with zero watermarks.",
                "pre_delay_s": 0.20,
                "post_delay_s": 0.45,
            },
            {
                "id": "06_outro",
                "is_outro": True,
                "tts_text": "Try it free anytime at omni tool dot worlds need dot com.",
                "display_text": "Try it free anytime at omnitool.worldsneed.com.",
                "pre_delay_s": 0.22,
                "post_delay_s": 1.15,
            },
        ],
    },
}


def run_module(module_id: str, out_dir: Path, keep_work: bool = False, reuse_audio: bool = False, render_only: bool = False):
    if module_id not in MODULES:
        raise ValueError(f"Unknown module {module_id}. Available: {list(MODULES)}")

    cfg = MODULES[module_id]
    work_dir = SCRATCH_WORK / module_id
    timeline_path = work_dir / "timeline.json"
    if (reuse_audio or render_only) and timeline_path.exists():
        print(f"[1/5] Reusing cached TTS timeline from {timeline_path}...", flush=True)
        timeline = json.loads(timeline_path.read_text(encoding="utf-8"))
    else:
        if work_dir.exists():
            shutil.rmtree(work_dir, ignore_errors=True)
        work_dir.mkdir(parents=True, exist_ok=True)
        print(f"[1/5] Generating TTS & word-aligned timeline for {module_id}...", flush=True)
        timeline = build_module_audio_and_timeline(
            cfg["steps"],
            work_dir,
            engine=cfg.get("engine", "kokoro"),
            voice=cfg.get("voice", "am_michael"),
            speed=float(cfg.get("speed", 1.07)),
            include_outro=True,
        )
    print(f"      Total planned duration: {timeline['total_duration_s']:.2f}s across {len(timeline['steps'])} steps.", flush=True)

    events_path = work_dir / "events.json"
    if render_only and events_path.exists():
        print("[2/5] Reusing captured Chrome frames & events...", flush=True)
    else:
        print("[2/5] Recording live Chrome session & verifying downloaded PDF...", flush=True)
        driver_script = ROOT / "scripts" / "video_pipeline" / "browser_driver.mjs"
        subprocess.run(
            ["node", str(driver_script), module_id, str(timeline_path), str(work_dir)],
            check=True,
        )

    events = json.loads(events_path.read_text(encoding="utf-8"))

    print("[3/5] Mixing narration + UI click/key/toast SFX + ducked ambient chord bed...", flush=True)
    master_wav = work_dir / "master_audio.wav"
    mix_final_audio(timeline, events["sfx_events"], work_dir, master_wav)

    modules_dir = out_dir / "modules"
    segments_dir = out_dir / "segments"
    subs_dir = out_dir / "subtitles"
    modules_dir.mkdir(parents=True, exist_ok=True)
    segments_dir.mkdir(parents=True, exist_ok=True)
    subs_dir.mkdir(parents=True, exist_ok=True)

    out_16x9 = modules_dir / f"{module_id}_landscape_16x9.mp4"
    out_9x16 = modules_dir / f"{module_id}_vertical_9x16.mp4"
    out_seg = segments_dir / f"{module_id}_segment_16x9.mp4"

    print(f"[4/5] Rendering 16:9 (1920x1080 @ 60fps) -> {out_16x9}...")
    render_video_variant(
        events_path,
        master_wav,
        out_16x9,
        mode="16x9",
        title=cfg["title"],
        subtitle=cfg["subtitle"],
        url_label=cfg["url"],
        include_outro=True,
    )

    print(f"[5/5] Rendering 9:16 (1080x1920 @ 60fps) -> {out_9x16}...")
    render_video_variant(
        events_path,
        master_wav,
        out_9x16,
        mode="9x16",
        title=cfg["title"],
        subtitle=cfg["subtitle"],
        url_label=cfg["url"],
        include_outro=True,
    )

    # Export clean stitchable segment (trimmed cleanly before outro card with gentle audio fade)
    outro_start = events.get("outro_start_s")
    if outro_start:
        seg_dur = max(1.0, float(outro_start))
        fade_st = max(0.0, seg_dur - 0.30)
        subprocess.run(
            [
                FFMPEG, "-y", "-i", str(out_16x9),
                "-t", f"{seg_dur:.3f}",
                "-af", f"afade=t=out:st={fade_st:.3f}:d=0.30",
                "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k",
                "-movflags", "+faststart",
                str(out_seg),
            ],
            check=True,
            capture_output=True,
        )
        # Save segment-only timeline (excluding outro) for future master stitching
        seg_tl = dict(timeline)
        seg_tl["steps"] = [s for s in timeline["steps"] if not s.get("is_outro")]
        seg_tl["subtitles"] = [c for c in timeline["subtitles"] if c["start_s"] < seg_dur]
        seg_tl["total_duration_s"] = seg_dur
        (segments_dir / f"{module_id}_timeline.json").write_text(json.dumps(seg_tl, indent=2), encoding="utf-8")

    write_subtitles(
        timeline["subtitles"],
        subs_dir / f"{module_id}_en.srt",
        subs_dir / f"{module_id}_en.vtt",
    )

    if not keep_work:
        shutil.rmtree(work_dir, ignore_errors=True)

    print("\nDONE! Produced:")
    print(f"  16:9 Master : {out_16x9}")
    print(f"  9:16 Short  : {out_9x16}")
    print(f"  Stitch Seg  : {out_seg}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Modular tutorial video builder for OmniTool Hub")
    parser.add_argument("module_id", nargs="?", default="pdf_sign_tutorial")
    parser.add_argument("--out-dir", default=str(ROOT / "promo_videos"))
    parser.add_argument("--keep-work", action="store_true")
    parser.add_argument("--reuse-audio", action="store_true")
    parser.add_argument("--render-only", action="store_true")
    args = parser.parse_args()
    run_module(args.module_id, Path(args.out_dir), keep_work=args.keep_work, reuse_audio=args.reuse_audio, render_only=args.render_only)
