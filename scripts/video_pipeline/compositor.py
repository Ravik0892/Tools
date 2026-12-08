import json
import math
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FFMPEG = r"F:\ffmpeg\bin\ffmpeg.exe" if Path(r"F:\ffmpeg\bin\ffmpeg.exe").exists() else "ffmpeg"

FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_SEMI = r"C:\Windows\Fonts\seguisb.ttf"
FONT_REG = r"C:\Windows\Fonts\segoeui.ttf"
FONT_MONO = r"C:\Windows\Fonts\consolab.ttf"

FPS = 60


def get_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    for p in (path, FONT_BOLD, r"C:\Windows\Fonts\arialbd.ttf", r"C:\Windows\Fonts\arial.ttf"):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def ease_in_out_cubic(u: float) -> float:
    u = max(0.0, min(1.0, u))
    if u < 0.5:
        return 4.0 * u * u * u
    return 1.0 - ((-2.0 * u + 2.0) ** 3) / 2.0


def build_cursor_sprite(scale: float = 1.0) -> Image.Image:
    """Create a crisp 2x supersampled pointer cursor with subtle drop shadow."""
    ss = 2
    base_w, base_h = 38, 44
    cw, ch = base_w * ss, base_h * ss

    poly = [
        (4, 3),
        (4, 28),
        (10.5, 22),
        (15, 31.5),
        (18.5, 29.8),
        (14, 20.5),
        (22.5, 20.5),
    ]
    poly_ss = [(x * ss, y * ss) for x, y in poly]

    shadow = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.polygon([(x + 2 * ss, y + 3 * ss) for x, y in poly_ss], fill=(0, 0, 0, 145))
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=2.2 * ss))

    fg = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fg)
    # Dark outer edge for contrast on white PDF paper & dark UI alike
    fd.polygon(poly_ss, fill=(255, 255, 255, 255), outline=(15, 23, 42, 245), width=int(2.2 * ss))

    combined = Image.alpha_composite(shadow, fg)
    out_w = max(8, int(round(base_w * scale)))
    out_h = max(8, int(round(base_h * scale)))
    return combined.resize((out_w, out_h), Image.Resampling.LANCZOS)


def create_gradient_bg(w: int, h: int) -> Image.Image:
    base = Image.new("RGBA", (w, h), (7, 10, 17, 255))
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((-int(w * 0.18), -int(h * 0.12), int(w * 0.55), int(h * 0.40)), fill=(0, 242, 254, 40))
    gd.ellipse((int(w * 0.48), int(h * 0.56), int(w * 1.18), int(h * 1.10)), fill=(157, 78, 221, 34))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=90))
    base = Image.alpha_composite(base, glow)

    grid = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gr = ImageDraw.Draw(grid)
    for x in range(0, w, 64):
        gr.line([(x, 0), (x, h)], fill=(255, 255, 255, 7), width=1)
    for y in range(0, h, 64):
        gr.line([(0, y), (w, y)], fill=(255, 255, 255, 7), width=1)
    return Image.alpha_composite(base, grid)


def render_outro_card(w: int, h: int, title: str, subtitle: str, url_label: str) -> Image.Image:
    canvas = create_gradient_bg(w, h)
    draw = ImageDraw.Draw(canvas)
    is_vert = h > w

    icon_path = ROOT / "social_media_assets" / "omnitool_icon_512x512.png"
    cy_mid = h // 2 - (40 if is_vert else 20)
    icon_sz = 126 if is_vert else 118

    if icon_path.exists():
        icon = Image.open(icon_path).convert("RGBA").resize((icon_sz, icon_sz), Image.Resampling.LANCZOS)
        mask = Image.new("L", (icon_sz, icon_sz), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, icon_sz, icon_sz), radius=28, fill=255)
        glow_l = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(glow_l).ellipse(
            (w // 2 - 90, cy_mid - 230, w // 2 + 90, cy_mid - 50),
            fill=(0, 242, 254, 72),
        )
        glow_l = glow_l.filter(ImageFilter.GaussianBlur(radius=36))
        canvas = Image.alpha_composite(canvas, glow_l)
        draw = ImageDraw.Draw(canvas)
        canvas.paste(icon, (w // 2 - icon_sz // 2, cy_mid - 210), mask)

    f_brand = get_font(FONT_BOLD, 58 if is_vert else 64)
    f_sub = get_font(FONT_SEMI, 26 if is_vert else 28)
    f_url = get_font(FONT_MONO, 21 if is_vert else 28)
    f_pill = get_font(FONT_SEMI, 20)

    for txt, font, y_pos, col in [
        ("OmniTool Hub", f_brand, cy_mid - 55, (248, 250, 252, 255)),
        (subtitle, f_sub, cy_mid + 26, (186, 230, 253, 255)),
    ]:
        tb = draw.textbbox((0, 0), txt, font=font)
        draw.text((w // 2 - (tb[2] - tb[0]) // 2, y_pos), txt, font=font, fill=col)

    # URL pill
    ub = draw.textbbox((0, 0), url_label, font=f_url)
    uw, uh = ub[2] - ub[0], ub[3] - ub[1]
    px, py = 30, 14
    pill_box = (w // 2 - uw // 2 - px, cy_mid + 96, w // 2 + uw // 2 + px, cy_mid + 96 + uh + py * 2)
    ov = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    od.rounded_rectangle(pill_box, radius=999, fill=(10, 24, 38, 235), outline=(0, 242, 254, 210), width=2)
    canvas = Image.alpha_composite(canvas, ov)
    draw = ImageDraw.Draw(canvas)
    draw.text((w // 2 - uw // 2, pill_box[1] + py - 2), url_label, font=f_url, fill=(0, 242, 254, 255))

    # Bottom trust pills
    pills = ["0 KB Uploaded", "Zero Watermarks", "Works Offline"]
    pill_boxes = []
    total_pw = 0
    for p in pills:
        pb = draw.textbbox((0, 0), p, font=f_pill)
        pw = (pb[2] - pb[0]) + 34
        pill_boxes.append((p, pw, pb[3] - pb[1]))
        total_pw += pw + 16
    total_pw -= 16
    cur_x = w // 2 - total_pw // 2
    py_row = pill_box[3] + 34
    ov2 = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    od2 = ImageDraw.Draw(ov2)
    for p, pw, ph in pill_boxes:
        od2.rounded_rectangle((cur_x, py_row, cur_x + pw, py_row + 38), radius=999, fill=(16, 185, 129, 28), outline=(52, 211, 153, 140), width=1)
        cur_x += pw + 16
    canvas = Image.alpha_composite(canvas, ov2)
    draw = ImageDraw.Draw(canvas)
    cur_x = w // 2 - total_pw // 2
    for p, pw, ph in pill_boxes:
        pb = draw.textbbox((0, 0), p, font=f_pill)
        draw.text((cur_x + (pw - (pb[2] - pb[0])) // 2, py_row + 8), p, font=f_pill, fill=(167, 243, 208, 255))
        cur_x += pw + 16

    return canvas.convert("RGB")


def prebuild_caption_sprites(subtitles: list[dict], max_w: int, font_size: int) -> list[dict]:
    """Pre-render crisp rounded caption pills once for zero per-frame text layout overhead."""
    font = get_font(FONT_SEMI, font_size)
    dummy = Image.new("RGBA", (10, 10))
    dd = ImageDraw.Draw(dummy)
    sprites = []
    for cue in subtitles:
        text = cue["text"]
        # Wrap if needed
        words = text.split()
        lines = []
        cur = []
        for w in words:
            trial = " ".join(cur + [w])
            tb = dd.textbbox((0, 0), trial, font=font)
            if tb[2] - tb[0] <= max_w - 56 or not cur:
                cur.append(w)
            else:
                lines.append(" ".join(cur))
                cur = [w]
        if cur:
            lines.append(" ".join(cur))

        line_heights = []
        line_widths = []
        for ln in lines:
            tb = dd.textbbox((0, 0), ln, font=font)
            line_widths.append(tb[2] - tb[0])
            line_heights.append(tb[3] - tb[1])

        box_w = min(max_w, max(line_widths) + 52)
        line_gap = 8
        inner_h = sum(line_heights) + line_gap * (len(lines) - 1)
        box_h = inner_h + 26

        img = Image.new("RGBA", (box_w + 16, box_h + 16), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        d.rounded_rectangle(
            (8, 8, box_w + 8, box_h + 8),
            radius=16,
            fill=(8, 12, 22, 228),
            outline=(0, 242, 254, 155),
            width=2,
        )
        y = 8 + 12
        for ln, lw, lh in zip(lines, line_widths, line_heights):
            d.text((8 + (box_w - lw) // 2, y - 2), ln, font=font, fill=(248, 250, 252, 255))
            y += lh + line_gap

        sprites.append({
            "start_s": float(cue["start_s"]),
            "end_s": float(cue["end_s"]),
            "img": img,
        })
    return sprites


def _interp_camera(keyframes: list[dict], t_s: float, mode_key: str) -> tuple[float, float, float, float]:
    """Interpolate (x1, y1, x2, y2) crop rectangle in source 1920x1080 space smoothly."""
    kfs = [k for k in keyframes if k.get("mode", "16x9") == mode_key]
    if not kfs:
        return (0.0, 0.0, 1920.0, 1080.0)
    if t_s <= kfs[0]["t_s"]:
        r = kfs[0]["rect"]
        return (float(r[0]), float(r[1]), float(r[2]), float(r[3]))
    if t_s >= kfs[-1]["t_s"]:
        r = kfs[-1]["rect"]
        return (float(r[0]), float(r[1]), float(r[2]), float(r[3]))
    for i in range(len(kfs) - 1):
        a, b = kfs[i], kfs[i + 1]
        if a["t_s"] <= t_s <= b["t_s"]:
            span = max(1e-6, b["t_s"] - a["t_s"])
            u = ease_in_out_cubic((t_s - a["t_s"]) / span)
            ra, rb = a["rect"], b["rect"]
            return (
                ra[0] + (rb[0] - ra[0]) * u,
                ra[1] + (rb[1] - ra[1]) * u,
                ra[2] + (rb[2] - ra[2]) * u,
                ra[3] + (rb[3] - ra[3]) * u,
            )
    r = kfs[-1]["rect"]
    return (float(r[0]), float(r[1]), float(r[2]), float(r[3]))


def _interp_cursor(samples: list[dict], t_s: float) -> tuple[float, float, bool]:
    if not samples:
        return (960.0, 540.0, False)
    if t_s <= samples[0]["t_s"]:
        s = samples[0]
        return (float(s["x"]), float(s["y"]), bool(s.get("visible", True)))
    if t_s >= samples[-1]["t_s"]:
        s = samples[-1]
        return (float(s["x"]), float(s["y"]), bool(s.get("visible", True)))
    # Binary search
    lo, hi = 0, len(samples) - 1
    while lo < hi - 1:
        mid = (lo + hi) // 2
        if samples[mid]["t_s"] <= t_s:
            lo = mid
        else:
            hi = mid
    a, b = samples[lo], samples[hi]
    if not a.get("visible", True):
        return (float(a["x"]), float(a["y"]), False)
    span = max(1e-6, b["t_s"] - a["t_s"])
    u = (t_s - a["t_s"]) / span
    return (
        a["x"] + (b["x"] - a["x"]) * u,
        a["y"] + (b["y"] - a["y"]) * u,
        bool(a.get("visible", True)),
    )


def render_video_variant(
    events_path: Path,
    audio_wav: Path,
    out_mp4: Path,
    mode: str,
    title: str,
    subtitle: str,
    url_label: str,
    include_outro: bool = True,
):
    """Composite captured frames + 60fps cursor + smooth camera + crisp captions into final MP4."""
    data = json.loads(events_path.read_text(encoding="utf-8"))
    frames_meta = data["frames"]
    cursor_samples = data["cursor_samples"]
    click_events = data["clicks"]
    camera_kfs = data["camera_keyframes"]
    subtitles = data["subtitles"]
    total_dur = float(data["total_duration_s"])
    outro_start = data.get("outro_start_s")

    is_vert = mode == "9x16"
    out_w, out_h = (1080, 1920) if is_vert else (1920, 1080)

    cursor_normal = build_cursor_sprite(1.0)
    cursor_pressed = build_cursor_sprite(0.86)

    caption_sprites = prebuild_caption_sprites(
        subtitles,
        max_w=960 if is_vert else 1280,
        font_size=30 if is_vert else 26,
    )

    outro_img = render_outro_card(out_w, out_h, title, subtitle, url_label) if (include_outro and outro_start is not None) else None

    # Prebuild 9:16 vertical stage header & rounded mask
    vert_bg = None
    vert_stage_box = (30, 320, 1050, 1490)  # 1020 x 1170 stage
    vert_stage_mask = None
    if is_vert:
        vert_bg = create_gradient_bg(out_w, out_h)
        d = ImageDraw.Draw(vert_bg)
        f_badge = get_font(FONT_BOLD, 21)
        f_title = get_font(FONT_BOLD, 50)
        f_sub = get_font(FONT_SEMI, 25)
        f_url = get_font(FONT_MONO, 24)

        badge = "OFFLINE PDF TUTORIAL  •  0 KB UPLOADED"
        bb = d.textbbox((0, 0), badge, font=f_badge)
        bw = (bb[2] - bb[0]) + 42
        ov = Image.new("RGBA", (out_w, out_h), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        od.rounded_rectangle((out_w // 2 - bw // 2, 74, out_w // 2 + bw // 2, 118), radius=999, fill=(0, 242, 254, 24), outline=(0, 242, 254, 175), width=2)
        # Stage border glow
        sx1, sy1, sx2, sy2 = vert_stage_box
        od.rounded_rectangle((sx1 - 3, sy1 - 3, sx2 + 3, sy2 + 3), radius=24, fill=(10, 15, 28, 255), outline=(0, 242, 254, 165), width=3)
        vert_bg = Image.alpha_composite(vert_bg, ov)
        d = ImageDraw.Draw(vert_bg)
        d.text((out_w // 2 - (bb[2] - bb[0]) // 2, 84), badge, font=f_badge, fill=(165, 243, 252, 255))

        tb = d.textbbox((0, 0), title, font=f_title)
        d.text((out_w // 2 - (tb[2] - tb[0]) // 2, 144), title, font=f_title, fill=(248, 250, 252, 255))
        sb = d.textbbox((0, 0), subtitle, font=f_sub)
        d.text((out_w // 2 - (sb[2] - sb[0]) // 2, 216), subtitle, font=f_sub, fill=(148, 163, 184, 255))

        ub = d.textbbox((0, 0), url_label, font=f_url)
        d.text((out_w // 2 - (ub[2] - ub[0]) // 2, 1828), url_label, font=f_url, fill=(148, 163, 184, 230))
        vert_bg = vert_bg.convert("RGB")

        sw, sh = sx2 - sx1, sy2 - sy1
        vert_stage_mask = Image.new("L", (sw, sh), 0)
        ImageDraw.Draw(vert_stage_mask).rounded_rectangle((0, 0, sw, sh), radius=20, fill=255)

    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg_log = out_mp4.with_suffix(".ffmpeg.log")
    cmd = [
        FFMPEG, "-y",
        "-loglevel", "error",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-pix_fmt", "rgb24",
        "-s", f"{out_w}x{out_h}",
        "-r", str(FPS),
        "-i", "-",
        "-i", str(audio_wav),
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "17",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        "-movflags", "+faststart",
        str(out_mp4),
    ]

    with open(ffmpeg_log, "wb") as err_f:
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=err_f)
        total_frames = int(math.ceil(total_dur * FPS))

        frame_idx = 0
        cached_src_path = None
        cached_src_img = None
        sub_idx = 0

        try:
            for f_num in range(total_frames):
                t_s = f_num / FPS

                while frame_idx + 1 < len(frames_meta) and frames_meta[frame_idx + 1]["t_s"] <= t_s:
                    frame_idx += 1

                src_path = frames_meta[frame_idx]["path"]
                if src_path != cached_src_path:
                    cached_src_img = Image.open(src_path).convert("RGB")
                    cached_src_path = src_path

                if include_outro and outro_start is not None and t_s >= outro_start:
                    out_frame = outro_img.copy()
                    if t_s - outro_start < 0.35:
                        alpha = (t_s - outro_start) / 0.35
                        base_comp = _compose_browser_frame(
                            cached_src_img, camera_kfs, cursor_samples, click_events,
                            cursor_normal, cursor_pressed, t_s, is_vert, vert_bg, vert_stage_box, vert_stage_mask, out_w, out_h
                        )
                        out_frame = Image.blend(base_comp, out_frame, ease_in_out_cubic(alpha))
                else:
                    out_frame = _compose_browser_frame(
                        cached_src_img, camera_kfs, cursor_samples, click_events,
                        cursor_normal, cursor_pressed, t_s, is_vert, vert_bg, vert_stage_box, vert_stage_mask, out_w, out_h
                    )

                while sub_idx < len(caption_sprites) and caption_sprites[sub_idx]["end_s"] < t_s:
                    sub_idx += 1
                if sub_idx < len(caption_sprites) and caption_sprites[sub_idx]["start_s"] <= t_s <= caption_sprites[sub_idx]["end_s"]:
                    sp = caption_sprites[sub_idx]["img"]
                    cx = (out_w - sp.width) // 2
                    cy = (1600 if is_vert else (out_h - sp.height - 28))
                    out_frame.paste(sp, (cx, cy), sp)

                proc.stdin.write(out_frame.tobytes())
        finally:
            proc.stdin.close()
            ret = proc.wait()

    if ret != 0:
        err_txt = ffmpeg_log.read_text(encoding="utf-8", errors="replace") if ffmpeg_log.exists() else ""
        raise RuntimeError(f"FFmpeg encode failed ({ret}): {err_txt}")
    if ffmpeg_log.exists():
        ffmpeg_log.unlink()


def _compose_browser_frame(
    src_img: Image.Image,
    camera_kfs: list[dict],
    cursor_samples: list[dict],
    click_events: list[dict],
    cursor_normal: Image.Image,
    cursor_pressed: Image.Image,
    t_s: float,
    is_vert: bool,
    vert_bg: Image.Image | None,
    vert_stage_box: tuple[int, int, int, int],
    vert_stage_mask: Image.Image | None,
    out_w: int,
    out_h: int,
) -> Image.Image:
    # Draw cursor & ripples in source 1920x1080 coordinates BEFORE camera crop so cursor scales naturally with zoom!
    cx, cy, c_vis = _interp_cursor(cursor_samples, t_s)
    working = src_img.copy()

    # Check active click ripples / press depression
    is_pressed = False
    active_ripples = []
    for cl in click_events:
        dt = t_s - float(cl["t_s"])
        if -0.04 <= dt <= 0.08:
            is_pressed = True
        if 0.0 <= dt <= 0.36:
            active_ripples.append((float(cl["x"]), float(cl["y"]), dt / 0.36))

    if active_ripples or c_vis:
        for rx, ry, p in active_ripples:
            rad = int(round(10 + 34 * (1 - (1 - p) ** 2)))
            alpha = int(175 * (1 - p))
            patch_sz = rad * 2 + 12
            patch = Image.new("RGBA", (patch_sz, patch_sz), (0, 0, 0, 0))
            pd = ImageDraw.Draw(patch)
            pc = patch_sz // 2
            pd.ellipse((pc - rad, pc - rad, pc + rad, pc + rad), outline=(0, 242, 254, alpha), width=3)
            working.paste(patch, (int(round(rx)) - pc, int(round(ry)) - pc), patch)

        if c_vis:
            sprite = cursor_pressed if is_pressed else cursor_normal
            px = int(round(cx - 4))
            py = int(round(cy - 3))
            working.paste(sprite, (px, py), sprite)

    mode_key = "9x16" if is_vert else "16x9"
    rx1, ry1, rx2, ry2 = _interp_camera(camera_kfs, t_s, mode_key)

    if not is_vert:
        # Direct 1:1 blit if unzoomed
        if abs(rx1) < 0.5 and abs(ry1) < 0.5 and abs(rx2 - 1920.0) < 0.5 and abs(ry2 - 1080.0) < 0.5:
            return working
        cropped = working.crop((int(round(rx1)), int(round(ry1)), int(round(rx2)), int(round(ry2))))
        return cropped.resize((out_w, out_h), Image.Resampling.BICUBIC)

    # Vertical 9:16 stage fit inside rounded box (letterbox/crop cleanly preserving aspect ratio)
    sx1, sy1, sx2, sy2 = vert_stage_box
    sw, sh = sx2 - sx1, sy2 - sy1
    cropped = working.crop((int(round(rx1)), int(round(ry1)), int(round(rx2)), int(round(ry2))))
    # Scale cropped region to match stage box height/width cleanly without distortion
    cw_src, ch_src = cropped.size
    scale = min(sw / cw_src, sh / ch_src)
    nw, nh = max(1, int(round(cw_src * scale))), max(1, int(round(ch_src * scale)))
    resized = cropped.resize((nw, nh), Image.Resampling.BICUBIC)

    stage = Image.new("RGB", (sw, sh), (10, 15, 28))
    ox = (sw - nw) // 2
    oy = (sh - nh) // 2
    stage.paste(resized, (ox, oy))

    out = vert_bg.copy()
    out.paste(stage, (sx1, sy1), vert_stage_mask)
    return out


def stitch_modules(
    chapters: list[dict],
    out_mp4: Path,
    chapters_txt: Path,
    master_srt: Path,
    master_vtt: Path,
    work_dir: Path,
    outro_title: str = "OmniTool Hub",
    outro_subtitle: str = "Complete Offline PDF Suite  •  0 KB Uploaded",
    outro_url: str = "omnitool.worldsneed.com/tool/pdf-editor-suite",
):
    """
    Combine recorded module segments into a seamless long-form tutorial with:
    - Animated 2.2s chapter title cards
    - Smooth 0.35s crossfades
    - Unified YouTube Chapters file + shifted .srt / .vtt subtitles
    """
    from .audio_engine import write_subtitles

    work_dir.mkdir(parents=True, exist_ok=True)
    part_files: list[Path] = []
    merged_subs: list[dict] = []
    chapter_lines: list[str] = []
    cursor_s = 0.0

    for idx, ch in enumerate(chapters, start=1):
        # Chapter card (2.2s)
        card_mp4 = work_dir / f"chapter_card_{idx:02d}.mp4"
        card_img = work_dir / f"chapter_card_{idx:02d}.png"
        _render_chapter_card(1920, 1080, idx, len(chapters), ch["chapter_title"], ch["chapter_desc"], card_img)
        subprocess.run([
            FFMPEG, "-y",
            "-loop", "1", "-i", str(card_img),
            "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
            "-t", "2.0",
            "-c:v", "libx264", "-r", str(FPS), "-crf", "17", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-shortest", str(card_mp4),
        ], check=True, capture_output=True)

        m = int(cursor_s // 60)
        s = int(cursor_s % 60)
        chapter_lines.append(f"{m:02d}:{s:02d} {ch['chapter_title']}")
        part_files.append(card_mp4)
        cursor_s += 2.0

        seg_mp4 = Path(ch["segment_mp4"])
        seg_tl = json.loads(Path(ch["timeline_json"]).read_text(encoding="utf-8"))
        for cue in seg_tl["subtitles"]:
            merged_subs.append({
                "start_s": round(cursor_s + float(cue["start_s"]), 3),
                "end_s": round(cursor_s + float(cue["end_s"]), 3),
                "text": cue["text"],
            })
        part_files.append(seg_mp4)
        cursor_s += float(seg_tl["total_duration_s"])

    # Outro 3.2s card
    outro_png = work_dir / "master_outro.png"
    outro_mp4 = work_dir / "master_outro.mp4"
    render_outro_card(1920, 1080, outro_title, outro_subtitle, outro_url).save(outro_png)
    subprocess.run([
        FFMPEG, "-y",
        "-loop", "1", "-i", str(outro_png),
        "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
        "-t", "3.2",
        "-c:v", "libx264", "-r", str(FPS), "-crf", "17", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-shortest", str(outro_mp4),
    ], check=True, capture_output=True)
    part_files.append(outro_mp4)

    concat_txt = work_dir / "master_concat.txt"
    concat_txt.write_text("\n".join(f"file '{p.as_posix()}'" for p in part_files), encoding="utf-8")
    subprocess.run([
        FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt),
        "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out_mp4),
    ], check=True, capture_output=True)

    chapters_txt.write_text("\n".join(chapter_lines) + "\n", encoding="utf-8")
    write_subtitles(merged_subs, master_srt, master_vtt)


def _render_chapter_card(w: int, h: int, idx: int, total: int, title: str, desc: str, out_png: Path):
    canvas = create_gradient_bg(w, h)
    d = ImageDraw.Draw(canvas)
    f_badge = get_font(FONT_BOLD, 24)
    f_title = get_font(FONT_BOLD, 66)
    f_desc = get_font(FONT_SEMI, 28)

    badge = f"PART {idx:02d} OF {total:02d}"
    bb = d.textbbox((0, 0), badge, font=f_badge)
    bw = (bb[2] - bb[0]) + 46
    ov = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(ov).rounded_rectangle(
        (w // 2 - bw // 2, h // 2 - 145, w // 2 + bw // 2, h // 2 - 96),
        radius=999, fill=(0, 242, 254, 24), outline=(0, 242, 254, 175), width=2,
    )
    canvas = Image.alpha_composite(canvas, ov)
    d = ImageDraw.Draw(canvas)
    d.text((w // 2 - (bb[2] - bb[0]) // 2, h // 2 - 134), badge, font=f_badge, fill=(165, 243, 252, 255))

    tb = d.textbbox((0, 0), title, font=f_title)
    d.text((w // 2 - (tb[2] - tb[0]) // 2, h // 2 - 58), title, font=f_title, fill=(248, 250, 252, 255))
    db = d.textbbox((0, 0), desc, font=f_desc)
    d.text((w // 2 - (db[2] - db[0]) // 2, h // 2 + 34), desc, font=f_desc, fill=(148, 163, 184, 255))
    canvas.convert("RGB").save(out_png)
