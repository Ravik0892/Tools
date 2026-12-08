import asyncio
import json
import math
import os
import random
import ssl
import subprocess
import wave
from pathlib import Path

import numpy as np
import soundfile as sf

FFMPEG = r"F:\ffmpeg\bin\ffmpeg.exe" if Path(r"F:\ffmpeg\bin\ffmpeg.exe").exists() else "ffmpeg"
FFPROBE = r"F:\ffmpeg\bin\ffprobe.exe" if Path(r"F:\ffmpeg\bin\ffprobe.exe").exists() else "ffprobe"
SAMPLE_RATE = 44100

_KOKORO_CACHE = None


def _get_kokoro():
    global _KOKORO_CACHE
    if _KOKORO_CACHE is None:
        from kokoro_onnx import Kokoro

        cache = Path.home() / ".cache" / "kokoro-onnx"
        model_path = cache / "kokoro-v1.0.fp16.onnx"
        if not model_path.exists():
            model_path = cache / "kokoro-v1.0.onnx"
        voices_path = cache / "voices-v1.0.bin"
        if not model_path.exists() or not voices_path.exists():
            raise FileNotFoundError(f"Kokoro model files not found in {cache}")
        _KOKORO_CACHE = Kokoro(str(model_path), str(voices_path))
    return _KOKORO_CACHE


def probe_duration(media_path: Path) -> float:
    res = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "json", str(media_path)],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(json.loads(res.stdout)["format"]["duration"])


def write_mono_wav(path: Path, samples: np.ndarray | list[float], sample_rate: int = SAMPLE_RATE):
    path.parent.mkdir(parents=True, exist_ok=True)
    arr = np.asarray(samples, dtype=np.float32)
    arr = np.clip(arr, -0.98, 0.98)
    pcm = (arr * 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm.tobytes())


def synthesize_sfx_library(sfx_dir: Path) -> dict[str, Path]:
    """Generate subtle tactile UI sound effects (click, key, toast)."""
    sfx_dir.mkdir(parents=True, exist_ok=True)
    rng = random.Random(42)

    # 1. Soft tactile mouse click (~38ms)
    t = np.arange(int(SAMPLE_RATE * 0.04), dtype=np.float32) / SAMPLE_RATE
    env = np.exp(-t * 145.0)
    tone = 0.65 * np.sin(2 * np.pi * (880.0 - 400.0 * (t / 0.04)) * t)
    thump = 0.35 * np.sin(2 * np.pi * 230.0 * t)
    click_path = sfx_dir / "click.wav"
    write_mono_wav(click_path, (tone + thump) * env * 0.36)

    # 2. Gentle keystroke tick (~22ms)
    t_k = np.arange(int(SAMPLE_RATE * 0.025), dtype=np.float32) / SAMPLE_RATE
    env_k = np.exp(-t_k * 195.0)
    noise_k = np.array([rng.random() * 2 - 1 for _ in range(len(t_k))], dtype=np.float32)
    body_k = 0.55 * np.sin(2 * np.pi * 1320.0 * t_k) + 0.22 * noise_k
    key_path = sfx_dir / "key.wav"
    write_mono_wav(key_path, body_k * env_k * 0.20)

    # 3. Clean soft notification chime (~400ms)
    t_t = np.arange(int(SAMPLE_RATE * 0.42), dtype=np.float32) / SAMPLE_RATE
    s1 = np.sin(2 * np.pi * 659.25 * t_t) * np.exp(-t_t * 9.0) * (1.0 - np.exp(-t_t * 180.0))
    t2 = np.maximum(0.0, t_t - 0.085)
    mask2 = (t_t >= 0.085).astype(np.float32)
    s2 = mask2 * np.sin(2 * np.pi * 880.0 * t2) * np.exp(-t2 * 8.0) * (1.0 - np.exp(-t2 * 180.0))
    toast_path = sfx_dir / "toast.wav"
    write_mono_wav(toast_path, (s1 * 0.32 + s2 * 0.38) * 0.42)

    return {"click": click_path, "key": key_path, "toast": toast_path}


def synthesize_ambient_bed(out_wav: Path, total_duration: float, voice_spans: list[tuple[float, float]]):
    """Synthesize a warm, non-fatiguing 4-chord ambient pad with automatic voice ducking."""
    total_samples = int(math.ceil((total_duration + 0.2) * SAMPLE_RATE))
    chords = [
        [130.81, 196.00, 246.94, 293.66, 329.63],  # Cmaj9
        [110.00, 164.81, 246.94, 293.66, 392.00],  # Am9
        [87.31,  174.61, 220.00, 261.63, 329.63],  # Fmaj9
        [98.00,  196.00, 246.94, 293.66, 329.63],  # G6
    ]
    bar_dur = 4.0

    duck = np.ones(total_samples, dtype=np.float32)
    for vs, ve in voice_spans:
        pad_pre = max(0, int((vs - 0.14) * SAMPLE_RATE))
        pad_post = min(total_samples - 1, int((ve + 0.20) * SAMPLE_RATE))
        duck[pad_pre : pad_post + 1] = 0.25

    # Smooth duck envelope via moving average / simple 2-pass window (~150ms)
    win = max(1, int(0.14 * SAMPLE_RATE))
    kernel = np.ones(win, dtype=np.float32) / win
    duck = np.convolve(duck, kernel, mode="same")

    t = np.arange(total_samples, dtype=np.float32) / SAMPLE_RATE
    bar_pos = t / bar_dur
    c_idx = (bar_pos.astype(np.int32)) % len(chords)
    next_idx = (c_idx + 1) % len(chords)
    bar_frac = bar_pos - np.floor(bar_pos)

    xf = np.clip((bar_frac - 0.82) / 0.18, 0.0, 1.0)
    xf = xf * xf * (3.0 - 2.0 * xf)

    val = np.zeros(total_samples, dtype=np.float32)
    weights = [0.22, 0.16, 0.16, 0.11, 0.11]
    chords_arr = np.asarray(chords, dtype=np.float32)
    for j in range(5):
        f1 = chords_arr[c_idx, j]
        f2 = chords_arr[next_idx, j]
        s1 = np.sin(2 * np.pi * f1 * t) + 0.16 * np.sin(2 * np.pi * f1 * 2.002 * t)
        s2 = np.sin(2 * np.pi * f2 * t) + 0.16 * np.sin(2 * np.pi * f2 * 2.002 * t)
        val += weights[j] * ((1.0 - xf) * s1 + xf * s2)

    fade_in_s = 0.45
    fade_out_s = 1.25
    env = np.ones(total_samples, dtype=np.float32)
    in_n = int(fade_in_s * SAMPLE_RATE)
    if in_n > 0:
        env[:in_n] = np.linspace(0.0, 1.0, min(in_n, total_samples), dtype=np.float32)
    out_start = max(0, int((total_duration - fade_out_s) * SAMPLE_RATE))
    out_end = min(total_samples, int(total_duration * SAMPLE_RATE))
    if out_end > out_start:
        env[out_start:out_end] = np.linspace(1.0, 0.0, out_end - out_start, dtype=np.float32) ** 1.3
    if out_end < total_samples:
        env[out_end:] = 0.0

    raw_wav = out_wav.with_suffix(".raw.wav")
    write_mono_wav(raw_wav, val * 0.21 * duck * env)

    subprocess.run(
        [
            FFMPEG, "-y", "-i", str(raw_wav),
            "-af", "lowpass=f=900,pan=stereo|c0=c0|c1=c0,aecho=0.8:0.75:32:0.16",
            "-ar", str(SAMPLE_RATE), "-ac", "2", str(out_wav),
        ],
        check=True,
        capture_output=True,
    )
    if raw_wav.exists():
        raw_wav.unlink()


def _trim_silence(samples: np.ndarray, sr: int, threshold: float = 0.0035, pad_s: float = 0.03) -> np.ndarray:
    active = np.where(np.abs(samples) > threshold)[0]
    if len(active) == 0:
        return samples
    pad = int(pad_s * sr)
    lo = max(0, int(active[0]) - pad)
    hi = min(len(samples), int(active[-1]) + pad)
    return samples[lo:hi]


def _synth_kokoro_step(text: str, voice: str, speed: float, out_wav: Path) -> float:
    kokoro = _get_kokoro()
    samples, sr = kokoro.create(text, voice=voice, speed=speed, lang="en-us")
    samples = _trim_silence(np.asarray(samples, dtype=np.float32), sr)
    raw_24k = out_wav.with_suffix(".24k.wav")
    sf.write(str(raw_24k), samples, sr)
    subprocess.run(
        [FFMPEG, "-y", "-i", str(raw_24k), "-ar", str(SAMPLE_RATE), "-ac", "2", str(out_wav)],
        check=True,
        capture_output=True,
    )
    if raw_24k.exists():
        raw_24k.unlink()
    return probe_duration(out_wav)


async def _synth_edge_step(text: str, voice: str, rate: str, out_wav: Path) -> tuple[float, list[dict]]:
    import edge_tts

    cert_file = os.environ.get("SSL_CERT_FILE")
    if cert_file and Path(cert_file).exists():
        ctx = ssl.create_default_context(cafile=cert_file)
        edge_tts.voices._SSL_CTX = ctx
        edge_tts.communicate._SSL_CTX = ctx

    comm = edge_tts.Communicate(
        text,
        voice=voice,
        rate=rate,
        proxy=os.environ.get("HTTPS_PROXY"),
        boundary="WordBoundary",
    )
    boundaries: list[dict] = []
    audio_bytes = bytearray()
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            audio_bytes.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            boundaries.append({
                "offset_s": chunk["offset"] / 10_000_000.0,
                "dur_s": chunk["duration"] / 10_000_000.0,
                "text": chunk["text"],
            })
    mp3 = out_wav.with_suffix(".mp3")
    mp3.write_bytes(bytes(audio_bytes))
    subprocess.run(
        [FFMPEG, "-y", "-i", str(mp3), "-ar", str(SAMPLE_RATE), "-ac", "2", str(out_wav)],
        check=True,
        capture_output=True,
    )
    return probe_duration(out_wav), boundaries


def _build_phrase_captions(display_text: str, boundaries: list[dict] | None, voice_dur: float, start_offset_s: float) -> list[dict]:
    """Split clean display_text into readable 4-7 word subtitle phrases aligned to spoken cadence."""
    words = display_text.split()
    if not words:
        return []
    chunks: list[list[str]] = []
    cur: list[str] = []
    for w in words:
        cur.append(w)
        ends_sentence = w.endswith((".", "!", "?", "—", ":"))
        ends_clause = w.endswith((",", ";")) and len(cur) >= 4
        if len(cur) >= 7 or (ends_sentence and len(cur) >= 2) or ends_clause:
            chunks.append(cur)
            cur = []
    if cur:
        if chunks and len(cur) <= 2:
            chunks[-1].extend(cur)
        else:
            chunks.append(cur)

    first_t = boundaries[0]["offset_s"] if boundaries else 0.03
    last_t = (boundaries[-1]["offset_s"] + boundaries[-1]["dur_s"]) if boundaries else max(0.3, voice_dur - 0.04)
    span = max(0.35, last_t - first_t)

    total_chars = sum(len(" ".join(c)) for c in chunks)
    cues = []
    acc = 0.0
    for c in chunks:
        line = " ".join(c)
        frac = len(line) / max(1, total_chars)
        dur = span * frac
        cues.append({
            "start_s": round(start_offset_s + first_t + acc, 3),
            "end_s": round(start_offset_s + first_t + acc + dur, 3),
            "text": line,
        })
        acc += dur
    if cues:
        cues[-1]["end_s"] = round(start_offset_s + last_t + 0.06, 3)
    return cues


def build_module_audio_and_timeline(
    steps: list[dict],
    work_dir: Path,
    engine: str = "kokoro",
    voice: str = "am_michael",
    speed: float = 1.07,
    edge_rate: str = "+3%",
    include_outro: bool = True,
) -> dict:
    """
    Generate per-step narration, measure exact timing, and emit timeline.json.
    Uses local Kokoro v1.0 neural TTS by default (zero cloud/proxy dependency),
    or Edge-TTS when engine='edge'.
    """
    work_dir.mkdir(parents=True, exist_ok=True)
    active_steps = [s for s in steps if include_outro or not s.get("is_outro")]

    synth_results = []
    for s in active_steps:
        wav = work_dir / f"tts_{s['id']}.wav"
        if engine == "edge":
            dur, boundaries = asyncio.run(_synth_edge_step(s["tts_text"], voice, edge_rate, wav))
        else:
            dur = _synth_kokoro_step(s["tts_text"], voice, speed, wav)
            boundaries = None
        synth_results.append((s, wav, dur, boundaries))

    timeline_steps = []
    all_cues = []
    voice_spans = []
    cursor_s = 0.0

    for step, wav_path, voice_dur, boundaries in synth_results:
        pre_s = float(step.get("pre_delay_s", 0.14))
        post_s = float(step.get("post_delay_s", 0.28))
        min_dur = float(step.get("min_duration_s", 0.0))
        step_dur = round(max(pre_s + voice_dur + post_s, min_dur), 3)

        voice_start = round(cursor_s + pre_s, 3)
        voice_end = round(voice_start + voice_dur, 3)
        voice_spans.append((voice_start, voice_end))

        display_text = step.get("display_text", step["tts_text"])
        cues = _build_phrase_captions(display_text, boundaries, voice_dur, voice_start)
        all_cues.extend(cues)

        timeline_steps.append({
            "id": step["id"],
            "is_outro": bool(step.get("is_outro", False)),
            "start_s": round(cursor_s, 3),
            "end_s": round(cursor_s + step_dur, 3),
            "duration_s": step_dur,
            "voice_start_s": voice_start,
            "voice_end_s": voice_end,
            "voice_dur_s": round(voice_dur, 3),
            "wav_path": str(wav_path),
            "display_text": display_text,
        })
        cursor_s = round(cursor_s + step_dur, 3)

    timeline = {
        "engine": engine,
        "voice": voice,
        "total_duration_s": cursor_s,
        "steps": timeline_steps,
        "voice_spans": voice_spans,
        "subtitles": all_cues,
    }
    (work_dir / "timeline.json").write_text(json.dumps(timeline, indent=2), encoding="utf-8")
    return timeline


def mix_final_audio(
    timeline: dict,
    sfx_events: list[dict],
    work_dir: Path,
    out_wav: Path,
    music_gain: float = 0.72,
):
    """Mix narration tracks + tactile UI SFX + ducked chord underscore into master stereo WAV."""
    total_dur = float(timeline["total_duration_s"])
    sfx_lib = synthesize_sfx_library(work_dir / "sfx")
    bed_wav = work_dir / "ambient_bed.wav"
    synthesize_ambient_bed(bed_wav, total_dur, [tuple(x) for x in timeline["voice_spans"]])

    inputs = ["-i", str(bed_wav)]
    filter_parts = [f"[0:a]volume={music_gain:.3f}[bed]"]
    mix_labels = ["[bed]"]
    idx = 1

    for st in timeline["steps"]:
        inputs.extend(["-i", st["wav_path"]])
        delay_ms = int(round(st["voice_start_s"] * 1000))
        lbl = f"[v{idx}]"
        filter_parts.append(
            f"[{idx}:a]highpass=f=85,acompressor=threshold=-18dB:ratio=2.2:attack=10:release=120,"
            f"volume=1.15,adelay={delay_ms}|{delay_ms}{lbl}"
        )
        mix_labels.append(lbl)
        idx += 1

    last_key_ms = -999
    for ev in sfx_events:
        kind = ev.get("kind")
        if kind not in sfx_lib:
            continue
        t_ms = int(round(float(ev["t_s"]) * 1000))
        if t_ms < 0 or t_ms >= int(total_dur * 1000) - 50:
            continue
        if kind == "key":
            if t_ms - last_key_ms < 45:
                continue
            last_key_ms = t_ms
            vol = 0.28
        elif kind == "click":
            vol = 0.48
        else:
            vol = 0.58

        inputs.extend(["-i", str(sfx_lib[kind])])
        lbl = f"[s{idx}]"
        filter_parts.append(f"[{idx}:a]pan=stereo|c0=c0|c1=c0,volume={vol:.2f},adelay={t_ms}|{t_ms}{lbl}")
        mix_labels.append(lbl)
        idx += 1

    all_mix = "".join(mix_labels)
    filter_parts.append(
        f"{all_mix}amix=inputs={len(mix_labels)}:duration=first:normalize=0,"
        f"alimiter=limit=0.92,atrim=0:{total_dur:.3f}[aout]"
    )

    subprocess.run(
        [FFMPEG, "-y", *inputs, "-filter_complex", ";".join(filter_parts), "-map", "[aout]", "-ar", str(SAMPLE_RATE), "-ac", "2", str(out_wav)],
        check=True,
        capture_output=True,
    )


def _fmt_srt(seconds: float) -> str:
    ms = max(0, int(round(seconds * 1000)))
    h = ms // 3_600_000
    m = (ms % 3_600_000) // 60_000
    s = (ms % 60_000) // 1000
    rem = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{rem:03d}"


def write_subtitles(subtitles: list[dict], srt_path: Path, vtt_path: Path):
    srt_path.parent.mkdir(parents=True, exist_ok=True)
    srt_lines = []
    vtt_lines = ["WEBVTT", ""]
    for i, cue in enumerate(subtitles, start=1):
        st = _fmt_srt(cue["start_s"])
        et = _fmt_srt(cue["end_s"])
        txt = cue["text"]
        srt_lines.append(f"{i}\n{st} --> {et}\n{txt}\n")
        vtt_lines.append(f"{st.replace(',', '.')} --> {et.replace(',', '.')}\n{txt}\n")
    srt_path.write_text("\n".join(srt_lines), encoding="utf-8")
    vtt_path.write_text("\n".join(vtt_lines), encoding="utf-8")
