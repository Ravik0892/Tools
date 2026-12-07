import argparse
import asyncio
import json
import math
import os
import shutil
import subprocess
from pathlib import Path

import edge_tts
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = r"F:\ffmpeg\bin\ffmpeg.exe" if Path(r"F:\ffmpeg\bin\ffmpeg.exe").exists() else "ffmpeg"
FFPROBE = r"F:\ffmpeg\bin\ffprobe.exe" if Path(r"F:\ffmpeg\bin\ffprobe.exe").exists() else "ffprobe"

FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_REG = r"C:\Windows\Fonts\segoeui.ttf"
FONT_SEMI = r"C:\Windows\Fonts\seguisb.ttf"
FONT_MONO = r"C:\Windows\Fonts\consolab.ttf"


def get_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    for candidate in (path, FONT_BOLD, r"C:\Windows\Fonts\arialbd.ttf", r"C:\Windows\Fonts\arial.ttf"):
        if os.path.exists(candidate):
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    cur: list[str] = []
    for w in words:
        trial = " ".join(cur + [w])
        bbox = draw.textbbox((0, 0), trial, font=font)
        if bbox[2] - bbox[0] <= max_width or not cur:
            cur.append(w)
        else:
            lines.append(" ".join(cur))
            cur = [w]
    if cur:
        lines.append(" ".join(cur))
    return lines


def create_base_canvas(w: int, h: int) -> Image.Image:
    base = Image.new("RGBA", (w, h), (7, 9, 14, 255))

    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((-int(w * 0.2), -int(h * 0.12), int(w * 0.55), int(h * 0.38)), fill=(0, 242, 254, 42))
    gd.ellipse((int(w * 0.45), int(h * 0.58), int(w * 1.18), int(h * 1.12)), fill=(157, 78, 221, 36))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=95))
    base = Image.alpha_composite(base, glow)

    grid = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gr = ImageDraw.Draw(grid)
    step = 64
    for x in range(0, w, step):
        gr.line([(x, 0), (x, h)], fill=(255, 255, 255, 7), width=1)
    for y in range(0, h, step):
        gr.line([(0, y), (w, y)], fill=(255, 255, 255, 7), width=1)
    return Image.alpha_composite(base, grid)


def draw_rounded_box(canvas_or_draw, xy, radius: int, fill, outline=None, width: int = 2):
    if isinstance(canvas_or_draw, Image.Image):
        overlay = Image.new("RGBA", canvas_or_draw.size, (0, 0, 0, 0))
        od = ImageDraw.Draw(overlay)
        od.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)
        composited = Image.alpha_composite(canvas_or_draw, overlay)
        canvas_or_draw.paste(composited)
        return
    canvas_or_draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)


def draw_vector_status_icon(draw: ImageDraw.ImageDraw, cx: int, cy: int, is_good: bool):
    r = 14
    if is_good:
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(16, 185, 129, 36), outline=(52, 211, 153, 220), width=2)
        draw.line([(cx - 6, cy + 1), (cx - 1, cy + 6), (cx + 7, cy - 5)], fill=(52, 211, 153, 255), width=3)
    else:
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(244, 63, 94, 34), outline=(251, 113, 133, 210), width=2)
        draw.line([(cx - 5, cy - 5), (cx + 5, cy + 5)], fill=(251, 113, 133, 255), width=3)
        draw.line([(cx - 5, cy + 5), (cx + 5, cy - 5)], fill=(251, 113, 133, 255), width=3)


def place_framed_screenshot(
    canvas: Image.Image,
    img_path: Path,
    box: tuple[int, int, int, int],
    url_label: str = "omnitool.worldsneed.com",
    glow_color=(0, 242, 254, 110),
):
    bx1, by1, bx2, by2 = box
    max_w, max_h = bx2 - bx1, by2 - by1
    chrome_h = 38
    pad = 8

    shot = Image.open(img_path).convert("RGBA")
    avail_w = max_w - pad * 2
    avail_h = max_h - chrome_h - pad * 2
    scale = min(avail_w / shot.width, avail_h / shot.height)
    nw, nh = max(1, int(shot.width * scale)), max(1, int(shot.height * scale))
    bw = nw + pad * 2
    bh = nh + chrome_h + pad * 2
    x1 = bx1 + (max_w - bw) // 2
    y1 = by1 + (max_h - bh) // 2
    x2, y2 = x1 + bw, y1 + bh

    glow_layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow_layer)
    gdraw.rounded_rectangle((x1 - 6, y1 - 6, x2 + 6, y2 + 6), radius=24, fill=glow_color)
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=20))
    canvas.alpha_composite(glow_layer)

    draw_rounded_box(canvas, (x1, y1, x2, y2), radius=18, fill=(13, 18, 30, 250), outline=(0, 242, 254, 155), width=2)
    draw = ImageDraw.Draw(canvas)

    draw.rounded_rectangle((x1 + 2, y1 + 2, x2 - 2, y1 + chrome_h), radius=16, fill=(20, 27, 45, 255))
    draw.rectangle((x1 + 2, y1 + 18, x2 - 2, y1 + chrome_h), fill=(20, 27, 45, 255))
    for idx, c in enumerate([(239, 68, 68, 235), (245, 158, 11, 235), (16, 185, 129, 235)]):
        cx = x1 + 20 + idx * 17
        cy = y1 + 19
        draw.ellipse((cx - 5, cy - 5, cx + 5, cy + 5), fill=c)

    url_font = get_font(FONT_MONO, 15)
    ub = draw.textbbox((0, 0), url_label, font=url_font)
    if ub[2] - ub[0] < bw - 140:
        draw.text((x1 + (bw - (ub[2] - ub[0])) // 2, y1 + 11), url_label, font=url_font, fill=(165, 243, 252, 230))

    resized = shot.resize((nw, nh), Image.Resampling.LANCZOS)
    mask = Image.new("L", (nw, nh), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, nw, nh), radius=10, fill=255)
    canvas.paste(resized, (x1 + pad, y1 + chrome_h + pad), mask)
    return (x1, y1, x2, y2)


def draw_header_and_caption(
    canvas: Image.Image,
    w: int,
    h: int,
    is_vertical: bool,
    step_idx: int,
    total_steps: int,
    badge: str,
    title: str,
    subtitle: str,
    caption: str,
):
    draw = ImageDraw.Draw(canvas)
    pad_x = 56 if is_vertical else 84
    top_y = 66 if is_vertical else 42

    icon_size = 44 if is_vertical else 40
    icon_path = ROOT / "social_media_assets" / "omnitool_icon_512x512.png"
    if icon_path.exists():
        icon = Image.open(icon_path).convert("RGBA").resize((icon_size, icon_size), Image.Resampling.LANCZOS)
        mask = Image.new("L", (icon_size, icon_size), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, icon_size, icon_size), radius=10, fill=255)
        canvas.paste(icon, (pad_x, top_y), mask)

    brand_font = get_font(FONT_BOLD, 28 if is_vertical else 24)
    url_font = get_font(FONT_MONO, 17 if is_vertical else 15)
    draw.text((pad_x + icon_size + 14, top_y - 2), "OmniTool Hub", font=brand_font, fill=(248, 250, 252, 255))
    draw.text((pad_x + icon_size + 14, top_y + 28), "omnitool.worldsneed.com", font=url_font, fill=(0, 242, 254, 220))

    step_text = f"0{step_idx} / 0{total_steps}"
    step_font = get_font(FONT_MONO, 20 if is_vertical else 18)
    sb = draw.textbbox((0, 0), step_text, font=step_font)
    sw = sb[2] - sb[0] + 34
    draw_rounded_box(
        canvas,
        (w - pad_x - sw, top_y + 4, w - pad_x, top_y + 42),
        radius=19,
        fill=(18, 24, 38, 230),
        outline=(0, 242, 254, 140),
        width=2,
    )
    draw = ImageDraw.Draw(canvas)
    draw.text((w - pad_x - sw + 17, top_y + 12), step_text, font=step_font, fill=(0, 242, 254, 255))

    prog_w = int((w - pad_x * 2) * (step_idx / total_steps))
    draw_rounded_box(canvas, (pad_x, top_y + 56, w - pad_x, top_y + 62), radius=3, fill=(255, 255, 255, 28))
    draw_rounded_box(canvas, (pad_x, top_y + 56, pad_x + prog_w, top_y + 62), radius=3, fill=(0, 242, 254, 235))
    draw = ImageDraw.Draw(canvas)

    title_top = top_y + (88 if is_vertical else 80)
    pill_font = get_font(FONT_BOLD, 19 if is_vertical else 17)
    pb = draw.textbbox((0, 0), badge, font=pill_font)
    pw = pb[2] - pb[0] + 54
    draw_rounded_box(
        canvas,
        (pad_x, title_top, pad_x + pw, title_top + 38),
        radius=19,
        fill=(0, 242, 254, 32),
        outline=(0, 242, 254, 165),
        width=2,
    )
    draw = ImageDraw.Draw(canvas)
    draw.ellipse((pad_x + 15, title_top + 14, pad_x + 25, title_top + 24), fill=(0, 242, 254, 255))
    draw.text((pad_x + 34, title_top + 7), badge, font=pill_font, fill=(165, 243, 252, 255))

    t_font = get_font(FONT_BOLD, 54 if is_vertical else 44)
    s_font = get_font(FONT_REG, 27 if is_vertical else 22)
    max_tw = w - pad_x * 2
    t_lines = wrap_text(draw, title, t_font, max_tw)
    cur_y = title_top + 54
    for line in t_lines:
        draw.text((pad_x, cur_y), line, font=t_font, fill=(248, 250, 252, 255))
        cur_y += 62 if is_vertical else 50

    cur_y += 6
    s_lines = wrap_text(draw, subtitle, s_font, max_tw)
    for line in s_lines:
        draw.text((pad_x, cur_y), line, font=s_font, fill=(148, 163, 184, 255))
        cur_y += 35 if is_vertical else 28

    cap_font = get_font(FONT_BOLD, 30 if is_vertical else 26)
    cap_max_w = w - pad_x * 2 - 48
    cap_lines = wrap_text(draw, caption, cap_font, cap_max_w)
    line_h = 40 if is_vertical else 34
    box_h = len(cap_lines) * line_h + 36
    cap_bottom = (h - 320) if is_vertical else (h - 34)
    cap_y1 = cap_bottom - box_h
    draw_rounded_box(
        canvas,
        (pad_x, cap_y1, w - pad_x, cap_bottom),
        radius=18,
        fill=(10, 14, 24, 238),
        outline=(255, 255, 255, 42),
        width=2,
    )
    draw = ImageDraw.Draw(canvas)
    for i, cline in enumerate(cap_lines):
        cb = draw.textbbox((0, 0), cline, font=cap_font)
        cx = (w - (cb[2] - cb[0])) // 2
        cy = cap_y1 + 17 + i * line_h
        draw.text((cx, cy), cline, font=cap_font, fill=(248, 250, 252, 255))

    return cur_y + 22, cap_y1 - 24


def render_comparison_stage(canvas: Image.Image, w: int, is_vertical: bool, y_top: int, y_bot: int, comp: dict):
    draw = ImageDraw.Draw(canvas)
    pad_x = 56 if is_vertical else 84

    if is_vertical:
        gap = 28
        card_h = min(310, (y_bot - y_top - gap) // 2)
        total_h = card_h * 2 + gap
        start_y = y_top + max(0, ((y_bot - y_top) - total_h) // 2)
        cards = [
            ((pad_x, start_y, w - pad_x, start_y + card_h), comp["bad_title"], False, comp["bad_items"]),
            ((pad_x, start_y + card_h + gap, w - pad_x, start_y + total_h), comp["good_title"], True, comp["good_items"]),
        ]
    else:
        gap = 36
        mid = w // 2
        card_h = min(380, y_bot - y_top - 20)
        cy = y_top + ((y_bot - y_top) - card_h) // 2
        cards = [
            ((pad_x, cy, mid - gap // 2, cy + card_h), comp["bad_title"], False, comp["bad_items"]),
            ((mid + gap // 2, cy, w - pad_x, cy + card_h), comp["good_title"], True, comp["good_items"]),
        ]

    hdr_font = get_font(FONT_BOLD, 26 if is_vertical else 24)
    item_font = get_font(FONT_SEMI, 25 if is_vertical else 22)

    for box, heading, is_good, items in cards:
        x1, y1, x2, y2 = box
        fill = (12, 24, 36, 235) if is_good else (28, 14, 22, 230)
        outline = (0, 242, 254, 185) if is_good else (244, 63, 94, 135)
        accent = (0, 242, 254, 255) if is_good else (251, 113, 133, 255)

        draw_rounded_box(canvas, box, radius=20, fill=fill, outline=outline, width=2)
        draw = ImageDraw.Draw(canvas)
        draw.text((x1 + 28, y1 + 22), heading, font=hdr_font, fill=accent)
        draw.line([(x1 + 28, y1 + 60), (x2 - 28, y1 + 60)], fill=(255, 255, 255, 32), width=1)

        iy = y1 + 82
        avail_w = (x2 - x1) - 104
        for it in items:
            draw_vector_status_icon(draw, x1 + 42, iy + 16, is_good)
            lines = wrap_text(draw, it, item_font, avail_w)
            for l in lines:
                draw.text((x1 + 74, iy + 2), l, font=item_font, fill=(226, 232, 240, 255))
                iy += 32 if is_vertical else 29
            iy += 14 if is_vertical else 16


def render_badges_strip(canvas: Image.Image, pad_x: int, w: int, y: int, pills: list[str], font_size: int = 22):
    draw = ImageDraw.Draw(canvas)
    font = get_font(FONT_BOLD, font_size)
    widths = [draw.textbbox((0, 0), p, font=font)[2] + 34 for p in pills]
    gap = 14
    total_w = sum(widths) + gap * (len(pills) - 1)
    cx = max(pad_x, (w - total_w) // 2)
    for pill, pw in zip(pills, widths):
        if cx + pw > w - pad_x:
            break
        draw_rounded_box(canvas, (cx, y, cx + pw, y + 42), radius=21, fill=(18, 24, 38, 235), outline=(0, 242, 254, 140), width=2)
        draw = ImageDraw.Draw(canvas)
        draw.text((cx + 17, y + 9), pill, font=font, fill=(224, 242, 254, 255))
        cx += pw + gap


def render_cta_stage(canvas: Image.Image, w: int, is_vertical: bool, y_top: int, y_bot: int, cta: dict):
    pad_x = 56 if is_vertical else 84
    hero_path = ROOT / "product_hunt_assets" / "00_omnitool_hero_showcase.png"

    if is_vertical:
        shot_h = int((y_bot - y_top) * 0.56)
        placed = place_framed_screenshot(
            canvas,
            hero_path,
            (pad_x, y_top + 10, w - pad_x, y_top + 10 + shot_h),
            url_label="omnitool.worldsneed.com",
        )
        card_y1 = placed[3] + 28
        card_y2 = min(y_bot, card_y1 + 260)
        draw_rounded_box(canvas, (pad_x, card_y1, w - pad_x, card_y2), radius=22, fill=(14, 22, 36, 245), outline=(0, 242, 254, 190), width=3)
        draw = ImageDraw.Draw(canvas)

        big_font = get_font(FONT_BOLD, 44)
        sub_font = get_font(FONT_SEMI, 23)
        url_str = "omnitool.worldsneed.com"
        ub = draw.textbbox((0, 0), url_str, font=big_font)
        draw.text(((w - (ub[2] - ub[0])) // 2, card_y1 + 38), url_str, font=big_font, fill=(0, 242, 254, 255))
        cta_str = cta["line"]
        cb = draw.textbbox((0, 0), cta_str, font=sub_font)
        draw.text(((w - (cb[2] - cb[0])) // 2, card_y1 + 104), cta_str, font=sub_font, fill=(241, 245, 249, 255))
        render_badges_strip(canvas, pad_x + 12, w, card_y1 + 170, cta["pills"], font_size=21)
    else:
        shot_w = int((w - pad_x * 2) * 0.54)
        place_framed_screenshot(
            canvas,
            hero_path,
            (pad_x, y_top + 16, pad_x + shot_w, y_bot - 16),
            url_label="omnitool.worldsneed.com",
        )
        cx1 = pad_x + shot_w + 36
        cx2 = w - pad_x
        draw_rounded_box(canvas, (cx1, y_top + 16, cx2, y_bot - 16), radius=22, fill=(14, 22, 36, 245), outline=(0, 242, 254, 180), width=3)
        draw = ImageDraw.Draw(canvas)
        icon = Image.open(ROOT / "social_media_assets" / "omnitool_icon_512x512.png").convert("RGBA").resize((96, 96), Image.Resampling.LANCZOS)
        ix = cx1 + ((cx2 - cx1) - 96) // 2
        iy = y_top + 60
        canvas.paste(icon, (ix, iy), icon)

        f1 = get_font(FONT_BOLD, 36)
        f2 = get_font(FONT_SEMI, 22)
        f3 = get_font(FONT_MONO, 28)
        for text, font, y_off, color in [
            (cta["heading"], f1, iy + 122, (248, 250, 252, 255)),
            ("omnitool.worldsneed.com", f3, iy + 184, (0, 242, 254, 255)),
            (cta["line"], f2, iy + 242, (167, 243, 208, 255)),
        ]:
            tb = draw.textbbox((0, 0), text, font=font)
            draw.text((cx1 + ((cx2 - cx1) - (tb[2] - tb[0])) // 2, y_off), text, font=font, fill=color)


LOCALE_PACKS = {
    "en": {
        "voice": "en-US-GuyNeural",
        "inset_label": "e-sign locally",
        "comparison": {
            "bad_title": "OTHER TOOL WEBSITES",
            "bad_items": [
                "Uploads your private PDFs & keys to remote servers",
                "Forced signups, file size limits & wait timers",
                "Covered in intrusive popups & tracking scripts",
            ],
            "good_title": "OMNITOOL HUB (ZERO-UPLOAD)",
            "good_items": [
                "0 KB Uploaded — runs 100% inside your browser",
                "49 powerhouse suites & 85+ tools free in 1 place",
                "Zero signups + works offline as an installable app",
            ],
        },
        "cta": {
            "heading": "Try OmniTool Hub Free",
            "line": "Free Forever Tools  •  No Login  •  Install Offline App",
            "pills": ["49+ Suites", "85+ Tools", "0 KB Uploaded"],
        },
        "scenes": [
            {
                "id": "01_hook",
                "badge": "PRIVACY PROBLEM",
                "title": "Stop Uploading Sensitive Files",
                "subtitle": "Most online tools send your PDFs, tokens & passwords to unknown servers.",
                "narration": "Stop uploading your confidential PDFs, API keys, and passwords to random websites.",
                "caption": "Why upload private files to random servers?",
                "kind": "comparison",
            },
            {
                "id": "02_dashboard",
                "badge": "ALL-IN-ONE WORKSPACE",
                "title": "49 Suites. Zero Server Uploads.",
                "subtitle": "Every essential PDF, developer, security & design utility runs locally in browser RAM.",
                "narration": "Meet OmniTool Hub: 49 powerhouse suites and 85 plus tools unified in one browser workspace — completely free with zero account signup.",
                "caption": "49 suites & 85+ tools • Zero signup required",
                "kind": "single_shot",
                "image": "product_hunt_assets/01_dashboard.png",
                "url": "omnitool.worldsneed.com",
                "pills": ["0 KB Uploaded", "Smart Paste Detect", "Instant Execution"],
            },
            {
                "id": "03_pdf",
                "badge": "PRIVATE PDF STUDIO",
                "title": "Sign, Redact & Compress Offline",
                "subtitle": "Sensitive contracts stay strictly on your device — no file caps or watermarks.",
                "narration": "Merge, e-sign, OCR, and permanently redact sensitive PDFs right inside your device memory — never on someone else's cloud.",
                "caption": "E-sign & redact PDFs safely — even without Wi-Fi",
                "kind": "single_shot",
                "image": "alternativeto_assets/pdf_studio_2_redact.png",
                "inset": "alternativeto_assets/pdf_studio_1_sign.png",
                "url": "omnitool.worldsneed.com/tool/pdf-editor-suite",
                "pills": ["Permanent Redaction", "E-Sign Offline", "Zero Watermarks"],
            },
            {
                "id": "04_dev",
                "badge": "BUILT FOR SPEED",
                "title": "Pipelines, JWT & Code Suites",
                "subtitle": "Decode production JWTs, format JSON or SQL, and chain transforms in 1 click.",
                "narration": "Need developer tools? Decode JWTs, format JSON and SQL, test regex, and chain entire multi-step pipelines in seconds.",
                "caption": "Decode JWTs & chain transforms 100% locally",
                "kind": "dual_shot",
                "image": "product_hunt_assets/02_pipeline_builder.png",
                "image2": "product_hunt_assets/03_jwt_decoder.png",
                "url": "omnitool.worldsneed.com/tool/pipeline-builder",
                "pills": ["Smart Chain Pipelines", "Zero-Leak JWT", "JSON & Regex"],
            },
            {
                "id": "05_cta",
                "badge": "INSTALLABLE PWA",
                "title": "Works Offline. Forever Private.",
                "subtitle": "No bloat, no forced login, ready whenever you need fast utility power.",
                "narration": "Install it as a standalone app that even works completely offline. Try it free today at omnitool dot worldsneed dot com.",
                "caption": "Try free today: omnitool.worldsneed.com",
                "kind": "cta",
            },
        ],
    },
    "es": {
        "voice": "es-ES-AlvaroNeural",
        "inset_label": "firma local",
        "comparison": {
            "bad_title": "OTRAS WEBS DE UTILIDADES",
            "bad_items": [
                "Suben tus PDFs, claves y tokens a servidores ajenos",
                "Registros obligatorios, límites y tiempos de espera",
                "Llenas de anuncios invasivos y rastreadores",
            ],
            "good_title": "OMNITOOL HUB (CERO SUBIDAS)",
            "good_items": [
                "0 KB subidos — todo corre 100% en tu navegador",
                "49 suites y más de 85 herramientas gratis en 1 lugar",
                "Sin cuentas ni registros + funciona sin conexión (PWA)",
            ],
        },
        "cta": {
            "heading": "Prueba OmniTool Hub Gratis",
            "line": "Gratis Para Usar  •  Sin Registro  •  App Sin Conexión",
            "pills": ["49+ Suites", "85+ Herramientas", "0 KB Subidos"],
        },
        "scenes": [
            {
                "id": "01_hook",
                "badge": "RIESGO DE PRIVACIDAD",
                "title": "Deja de Subir Archivos Privados",
                "subtitle": "La mayoría de webs envían tus PDFs, tokens y contraseñas a servidores desconocidos.",
                "narration": "Deja de subir tus archivos PDF confidenciales, claves API y contraseñas a páginas web desconocidas.",
                "caption": "¿Por qué subir tus datos privados a servidores ajenos?",
                "kind": "comparison",
            },
            {
                "id": "02_dashboard",
                "badge": "SUITE TODO EN UNO",
                "title": "49 Suites. Cero Subidas al Servidor.",
                "subtitle": "Cada herramienta de PDF, desarrollo, seguridad y diseño corre en tu navegador.",
                "narration": "Conoce OmniTool Hub: 49 suites potentes y más de 85 herramientas reunidas en un solo lugar, totalmente gratis y sin crear cuenta.",
                "caption": "49 suites y 85+ herramientas • Sin registro obligatorio",
                "kind": "single_shot",
                "image": "product_hunt_assets/01_dashboard.png",
                "url": "omnitool.worldsneed.com/?lang=es",
                "pills": ["0 KB Subidos", "Pegado Inteligente", "Instantáneo"],
            },
            {
                "id": "03_pdf",
                "badge": "ESTUDIO PDF PRIVADO",
                "title": "Firma, Censura y Comprime Offline",
                "subtitle": "Tus contratos se quedan en tu dispositivo — sin marcas de agua ni límites.",
                "narration": "Une, firma, aplica OCR y censura texto confidencial en PDF directamente en la memoria de tu dispositivo, nunca en la nube.",
                "caption": "Firma y censura PDFs de forma segura — incluso sin Wi-Fi",
                "kind": "single_shot",
                "image": "alternativeto_assets/pdf_studio_2_redact.png",
                "inset": "alternativeto_assets/pdf_studio_1_sign.png",
                "url": "omnitool.worldsneed.com/tool/pdf-editor-suite",
                "pills": ["Censura Permanente", "Firma Offline", "Sin Marcas"],
            },
            {
                "id": "04_dev",
                "badge": "VELOCIDAD PARA DEVS",
                "title": "Pipelines, JWT y Código Local",
                "subtitle": "Decodifica JWTs de producción, formatea JSON o SQL y encadena flujos en 1 clic.",
                "narration": "¿Necesitas herramientas dev? Decodifica tokens JWT, formatea JSON y SQL, prueba regex y encadena flujos completos en segundos.",
                "caption": "Decodifica JWT y encadena pasos 100% en tu dispositivo",
                "kind": "dual_shot",
                "image": "product_hunt_assets/02_pipeline_builder.png",
                "image2": "product_hunt_assets/03_jwt_decoder.png",
                "url": "omnitool.worldsneed.com/tool/pipeline-builder",
                "pills": ["Pipelines Visuales", "JWT Sin Fugas", "JSON y Regex"],
            },
            {
                "id": "05_cta",
                "badge": "PWA INSTALABLE",
                "title": "Funciona Offline. Siempre Privado.",
                "subtitle": "Rápido, ligero y listo en cualquier momento sin depender de internet.",
                "narration": "Instálalo como una aplicación independiente que incluso funciona sin conexión. Pruébalo gratis hoy en omnitool punto worldsneed punto com.",
                "caption": "Pruébalo gratis hoy: omnitool.worldsneed.com",
                "kind": "cta",
            },
        ],
    },
}


SUBTITLE_TRANSLATIONS = {
    "en": [
        "Stop uploading your confidential PDFs, API keys, and passwords to random websites.",
        "Meet OmniTool Hub: 49 powerhouse suites & 85+ tools in one workspace — free, with zero signup.",
        "Merge, e-sign, OCR, and redact sensitive PDFs right inside your device memory — never on someone else's cloud.",
        "Decode JWTs, format JSON and SQL, test regex, and chain entire multi-step pipelines locally in seconds.",
        "Install OmniTool Hub offline as a PWA. Try it free today at omnitool.worldsneed.com.",
    ],
    "es": [
        "Deja de subir tus PDFs confidenciales, claves API y contraseñas a sitios web desconocidos.",
        "Conoce OmniTool Hub: 49 suites y más de 85 herramientas en un solo espacio — gratis y sin registro.",
        "Une, firma, aplica OCR y censura PDFs confidenciales en tu propia memoria — nunca en la nube.",
        "Decodifica JWTs, formatea JSON y SQL, prueba regex y encadena flujos completos localmente en segundos.",
        "Instala OmniTool Hub como app offline (PWA). Pruébalo gratis en omnitool.worldsneed.com.",
    ],
    "pt": [
        "Pare de enviar PDFs confidenciais, chaves de API e senhas para sites aleatórios.",
        "Conheça o OmniTool Hub: 49 suítes e mais de 85 ferramentas em um só lugar — grátis e sem cadastro.",
        "Junte, assine, faça OCR e oculte dados em PDFs direto na memória do dispositivo — nunca na nuvem.",
        "Decodifique JWTs, formate JSON e SQL, teste regex e encadeie fluxos completos localmente em segundos.",
        "Instale o OmniTool Hub como app offline (PWA). Teste grátis em omnitool.worldsneed.com.",
    ],
    "de": [
        "Laden Sie vertrauliche PDFs, API-Keys und Passwörter nicht mehr auf fremde Websites hoch.",
        "OmniTool Hub: 49 Suiten und über 85 Tools in einem Workspace — kostenlos und ohne Registrierung.",
        "PDFs direkt im Gerätespeicher zusammenführen, signieren, OCR ausführen und schwärzen — niemals in der Cloud.",
        "JWTs dekodieren, JSON und SQL formatieren, Regex testen und Pipelines in Sekunden lokal verketten.",
        "Als Offline-PWA installieren. Jetzt kostenlos testen auf omnitool.worldsneed.com.",
    ],
    "fr": [
        "Arrêtez d'envoyer vos PDF confidentiels, clés API et mots de passe vers des sites inconnus.",
        "Découvrez OmniTool Hub : 49 suites et plus de 85 outils dans un espace unique — gratuit, sans inscription.",
        "Fusionnez, signez, appliquez l'OCR et biffez vos PDF directement en mémoire locale — jamais sur un serveur.",
        "Décodez des JWT, formatez JSON/SQL, testez des regex et enchaînez des pipelines complets en quelques secondes.",
        "Installez OmniTool Hub en PWA hors ligne. Essayez gratuitement sur omnitool.worldsneed.com.",
    ],
    "hi": [
        "अपने गोपनीय PDF, API कुंजियाँ और पासवर्ड किसी भी वेबसाइट पर अपलोड करना बंद करें।",
        "OmniTool Hub से मिलें: एक ही ब्राउज़र वर्कस्पेस में 49 सूट और 85+ टूल्स — बिल्कुल मुफ्त, बिना साइन-अप के।",
        "संवेदनशील PDF को सीधे अपने डिवाइस मेमोरी में मर्ज, ई-साइन, OCR और रेडैक्ट करें — कभी क्लाउड पर नहीं।",
        "JWT डिकोड करें, JSON/SQL फॉर्मेट करें, Regex जांचें और सेकंडों में मल्टी-स्टेप पाइपलाइन लोकल चलाएं।",
        "इसे ऑफलाइन ऐप (PWA) के रूप में इंस्टॉल करें। आज ही मुफ्त आज़माएं: omnitool.worldsneed.com",
    ],
}


def render_scene_image(pack: dict, scene: dict, idx: int, total: int, w: int, h: int, out_path: Path):
    is_vertical = h > w
    canvas = create_base_canvas(w, h)
    y_top, y_bot = draw_header_and_caption(
        canvas,
        w,
        h,
        is_vertical,
        idx,
        total,
        scene["badge"],
        scene["title"],
        scene["subtitle"],
        scene["caption"],
    )

    pad_x = 56 if is_vertical else 84
    kind = scene["kind"]
    if kind == "comparison":
        render_comparison_stage(canvas, w, is_vertical, y_top, y_bot, pack["comparison"])
    elif kind == "single_shot":
        pills_h = 66
        shot_h = y_bot - y_top - pills_h
        if not is_vertical:
            shot_w = min(int(shot_h * 1.78), w - pad_x * 2)
            sx1 = (w - shot_w) // 2
            sx2 = sx1 + shot_w
        else:
            sx1, sx2 = pad_x, w - pad_x
        main_box = place_framed_screenshot(
            canvas,
            ROOT / scene["image"],
            (sx1, y_top + 6, sx2, y_top + shot_h),
            url_label=scene["url"],
        )
        if "inset" in scene and is_vertical:
            if main_box[3] + 240 <= y_bot - pills_h:
                place_framed_screenshot(
                    canvas,
                    ROOT / scene["inset"],
                    (pad_x + 48, main_box[3] + 18, w - pad_x - 48, y_bot - pills_h),
                    url_label=pack["inset_label"],
                    glow_color=(16, 185, 129, 100),
                )
        render_badges_strip(canvas, pad_x, w, y_bot - 46, scene["pills"])
    elif kind == "dual_shot":
        pills_h = 62
        avail_h = y_bot - y_top - pills_h
        if is_vertical:
            each_h = (avail_h - 22) // 2
            place_framed_screenshot(canvas, ROOT / scene["image"], (pad_x, y_top, w - pad_x, y_top + each_h), url_label="/tool/pipeline-builder")
            place_framed_screenshot(canvas, ROOT / scene["image2"], (pad_x, y_top + each_h + 22, w - pad_x, y_top + each_h * 2 + 22), url_label="/tool/jwt-decoder", glow_color=(157, 78, 221, 105))
        else:
            gap = 28
            half_w = (w - pad_x * 2 - gap) // 2
            place_framed_screenshot(canvas, ROOT / scene["image"], (pad_x, y_top + 12, pad_x + half_w, y_top + avail_h - 8), url_label="/tool/pipeline-builder")
            place_framed_screenshot(canvas, ROOT / scene["image2"], (pad_x + half_w + gap, y_top + 12, w - pad_x, y_top + avail_h - 8), url_label="/tool/jwt-decoder", glow_color=(157, 78, 221, 105))
        render_badges_strip(canvas, pad_x, w, y_bot - 46, scene["pills"])
    elif kind == "cta":
        render_cta_stage(canvas, w, is_vertical, y_top, y_bot, pack["cta"])

    canvas.convert("RGB").save(out_path, quality=95)


async def generate_narration(lang: str, pack: dict, work_dir: Path) -> list[tuple[Path, float]]:
    results = []
    voice = pack["voice"]
    for sc in pack["scenes"]:
        mp3_path = work_dir / f"{lang}_{sc['id']}.mp3"
        try:
            comm = edge_tts.Communicate(sc["narration"], voice=voice, rate="+4%")
            await comm.save(str(mp3_path))
        except Exception:
            wav_fb = work_dir / f"{lang}_{sc['id']}_fb.wav"
            ps_text = sc["narration"].replace("'", "''")
            ps_cmd = (
                f"Add-Type -AssemblyName System.Speech; "
                f"$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
                f"$s.Rate = 1; $s.SetOutputToWaveFile('{wav_fb}'); "
                f"$s.Speak('{ps_text}'); $s.Dispose()"
            )
            subprocess.run(["powershell", "-NoProfile", "-Command", ps_cmd], check=True)
            subprocess.run([FFMPEG, "-y", "-i", str(wav_fb), "-b:a", "192k", str(mp3_path)], check=True, capture_output=True)
        probe = subprocess.run(
            [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "json", str(mp3_path)],
            capture_output=True,
            text=True,
            check=True,
        )
        dur = float(json.loads(probe.stdout)["format"]["duration"])
        results.append((mp3_path, dur))
    return results


def build_video(lang: str, pack: dict, work_dir: Path, out_mp4: Path, width: int, height: int, audio_info: list[tuple[Path, float]]) -> list[float]:
    tag = f"{lang}_{width}x{height}"
    fade_d = 0.30
    scene_durs = []
    img_paths = []
    scenes = pack["scenes"]

    for i, (sc, (_, adur)) in enumerate(zip(scenes, audio_info), start=1):
        img_p = work_dir / f"{sc['id']}_{tag}.png"
        render_scene_image(pack, sc, i, len(scenes), width, height, img_p)
        img_paths.append(img_p)
        dur = math.ceil((adur + 0.55) * 100) / 100
        scene_durs.append(dur)

    padded_audios = []
    for i, ((mp3, _), target_dur) in enumerate(zip(audio_info, scene_durs)):
        pad_wav = work_dir / f"aud_{i}_{tag}.wav"
        effective_dur = target_dur - (fade_d if i < len(scenes) - 1 else 0.0)
        subprocess.run(
            [
                FFMPEG, "-y", "-i", str(mp3),
                "-af", f"adelay=120|120,apad,atrim=0:{effective_dur:.3f}",
                "-ar", "44100", "-ac", "2", str(pad_wav),
            ],
            check=True,
            capture_output=True,
        )
        padded_audios.append(pad_wav)

    concat_list = work_dir / f"aud_concat_{tag}.txt"
    concat_list.write_text("\n".join(f"file '{p.as_posix()}'" for p in padded_audios), encoding="utf-8")
    merged_wav = work_dir / f"merged_{tag}.wav"
    subprocess.run(
        [FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(merged_wav)],
        check=True,
        capture_output=True,
    )

    cmd = [FFMPEG, "-y"]
    for img_p in img_paths:
        cmd.extend(["-i", str(img_p)])
    cmd.extend(["-i", str(merged_wav)])

    filters = []
    for i, dur in enumerate(scene_durs):
        frames = max(1, int(round(dur * 30)))
        filters.append(
            f"[{i}:v]scale=w={width*2}:h={height*2}:flags=lanczos,zoompan=z='1+0.03*(on/{max(1, frames - 1)})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={width}x{height}:fps=30,setsar=1,format=yuv420p[v{i}]"
        )

    offset = 0.0
    prev = "[v0]"
    for i in range(1, len(scene_durs)):
        offset += scene_durs[i - 1] - fade_d
        out_label = "[vout]" if i == len(scene_durs) - 1 else f"[xf{i}]"
        filters.append(f"{prev}[v{i}]xfade=transition=fade:duration={fade_d}:offset={offset:.3f}{out_label}")
        prev = out_label

    cmd.extend([
        "-filter_complex", ";".join(filters),
        "-map", "[vout]",
        "-map", f"{len(img_paths)}:a",
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        "-movflags", "+faststart",
        str(out_mp4),
    ])
    subprocess.run(cmd, check=True, capture_output=True)
    return scene_durs


def fmt_srt_time(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    h = ms // 3_600_000
    m = (ms % 3_600_000) // 60_000
    s = (ms % 60_000) // 1000
    rem = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{rem:03d}"


def write_multilingual_subtitles(out_dir: Path, scene_spans: list[tuple[float, float]]):
    sub_dir = out_dir / "subtitles"
    sub_dir.mkdir(parents=True, exist_ok=True)
    for lang, lines in SUBTITLE_TRANSLATIONS.items():
        srt_blocks = []
        vtt_blocks = ["WEBVTT", ""]
        for i, ((start_s, end_s), text) in enumerate(zip(scene_spans, lines), start=1):
            st = fmt_srt_time(start_s)
            et = fmt_srt_time(end_s)
            srt_blocks.append(f"{i}\n{st} --> {et}\n{text}\n")
            vtt_blocks.append(f"{st.replace(',', '.')} --> {et.replace(',', '.')}\n{text}\n")
        (sub_dir / f"omnitool_intro_{lang}.srt").write_text("\n".join(srt_blocks), encoding="utf-8")
        (sub_dir / f"omnitool_intro_{lang}.vtt").write_text("\n".join(vtt_blocks), encoding="utf-8")
    print(f"  Generated 6-language .srt + .vtt subtitles in {sub_dir}")


def write_social_copy(out_dir: Path):
    copy_md = """# OmniTool Hub — Intro & Benefits Video Social Upload Kit

Ready-to-publish titles, hooks, descriptions, subtitles, and zero-overwhelm posting checklist.

---

## Quick First Upload Plan (Zero Overwhelm)

You only need **2 languages** right now:
1. **English** (`omnitool_intro_vertical_9x16.mp4` + `omnitool_intro_landscape_16x9.mp4`)
2. **Spanish** (`omnitool_intro_es_vertical_9x16.mp4`)
Plus upload all 6 `.srt` files in `promo_videos/subtitles/` under **YouTube Studio → Subtitles** so PT/DE/FR/HI viewers immediately get native captions!

---

## 1. English (`EN`) — YouTube Shorts / Instagram Reels / TikTok

- **File**: `omnitool_intro_vertical_9x16.mp4` (or `omnitool_intro_landscape_16x9.mp4` for YouTube / LinkedIn / X)
- **Title**:
  `Stop Uploading Private PDFs & JWTs — Use This Offline Browser Suite Instead`
- **Description**:
  ```text
  Every time you use a random online converter, your files and tokens hit someone else's server.

  OmniTool Hub runs 49+ suites & 85+ utilities (PDF e-sign/redact, JWT decoder, JSON/SQL formatter, image & audio tools) 100% locally in your browser memory:
  ✔ 0 KB uploaded to external servers
  ✔ No account or forced login
  ✔ Installable offline PWA (works even with Wi-Fi off)

  Try it free: https://omnitool.worldsneed.com/
  Comment which tool you want demonstrated next!

  #developer #webdev #cybersecurity #privacy #pdftools #productivity #coding #omnitoolhub
  ```

---

## 2. Spanish (`ES`) — YouTube Shorts / Instagram Reels / TikTok

- **File**: `omnitool_intro_es_vertical_9x16.mp4`
- **Title**:
  `Deja de Subir tus PDFs y Claves Privadas — Usa Estas 49 Herramientas Offline`
- **Description**:
  ```text
  Cada vez que usas un conversor online común, tus documentos y contraseñas se envían a servidores externos.

  OmniTool Hub ejecuta 49 suites y más de 85 herramientas (Editor/Firma/Censura PDF, JWT, JSON/SQL, imagen y audio) 100% en tu navegador:
  ✔ 0 KB subidos a servidores
  ✔ Gratis y sin registro obligatorio
  ✔ App instalable offline (funciona sin internet)

  Pruébalo gratis: https://omnitool.worldsneed.com/?lang=es
  Guías en español: https://omnitool.worldsneed.com/guides/es/

  #desarrolloweb #programacion #ciberseguridad #privacidad #pdf #productividad #omnitoolhub
  ```
"""
    (out_dir / "omnitool_intro_social_copy.md").write_text(copy_md, encoding="utf-8")


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--lang", default="all", choices=["en", "es", "all"])
    parser.add_argument("--formats", default="both", choices=["vertical", "landscape", "both"])
    parser.add_argument("--srt", action="store_true", help="Export 6-language SRT/VTT subtitle files synced to English timing")
    parser.add_argument("--thumbnails-only", action="store_true", help="Only render crisp 9:16 and 16:9 cover thumbnails")
    args = parser.parse_args()

    out_dir = ROOT / "promo_videos"
    out_dir.mkdir(parents=True, exist_ok=True)
    generate_cover_thumbnails(out_dir)
    if args.thumbnails_only:
        return
    work_dir = Path(r"C:\Users\DELL\.gemini\antigravity\brain\0738a76e-d9d6-4e8d-aab4-01b58947db84\scratch\video_build")
    if work_dir.exists():
        shutil.rmtree(work_dir)
    work_dir.mkdir(parents=True, exist_ok=True)

    langs = ["en", "es"] if args.lang == "all" else [args.lang]

    for lang in langs:
        pack = LOCALE_PACKS[lang]
        print(f"Generating {lang.upper()} narration via edge-tts ({pack['voice']})...")
        audio_info = await generate_narration(lang, pack, work_dir)
        suffix = "" if lang == "en" else f"_{lang}"

        if args.formats in ("vertical", "both"):
            vp = out_dir / f"omnitool_intro{suffix}_vertical_9x16.mp4"
            print(f"Rendering {vp.name}...")
            build_video(lang, pack, work_dir, vp, 1080, 1920, audio_info)
        if args.formats in ("landscape", "both"):
            lp = out_dir / f"omnitool_intro{suffix}_landscape_16x9.mp4"
            print(f"Rendering {lp.name}...")
            build_video(lang, pack, work_dir, lp, 1920, 1080, audio_info)

    if args.srt:
        print("Generating 6-language YouTube/Web SRT + VTT subtitles synced to EN timing...")
        en_audio = await generate_narration("en", LOCALE_PACKS["en"], work_dir)
        fade_d = 0.30
        spans = []
        cursor = 0.0
        for idx, (_, adur) in enumerate(en_audio):
            dur = math.ceil((adur + 0.55) * 100) / 100
            start = cursor + 0.12
            end = min(cursor + dur - (fade_d if idx < len(en_audio) - 1 else 0.08), cursor + adur + 0.30)
            spans.append((start, end))
            cursor += dur - fade_d
        write_multilingual_subtitles(out_dir, spans)

    write_social_copy(out_dir)


def generate_cover_thumbnails(out_dir: Path):
    """Render clean, zero-clutter 9:16 Reels cover (1:1 center-safe) & 16:9 LinkedIn/YouTube thumbnail."""
    icon_path = ROOT / "social_media_assets" / "omnitool_icon_512x512.png"
    dash_path = ROOT / "product_hunt_assets" / "01_dashboard.png"
    pdf_path = ROOT / "alternativeto_assets" / "pdf_studio_2_redact.png"

    # 1. Instagram Reels / TikTok Cover (1080x1920, key hook kept inside center 1080x1080 y=420..1500)
    w, h = 1080, 1920
    c = create_base_canvas(w, h)
    draw = ImageDraw.Draw(c)
    pad_x = 74

    # Draw subtle 1:1 grid highlight frame subtly behind center area
    draw_rounded_box(c, (42, 430, w - 42, 1490), radius=28, fill=(11, 16, 28, 225), outline=(0, 242, 254, 155), width=3)
    draw = ImageDraw.Draw(c)

    if icon_path.exists():
        icon = Image.open(icon_path).convert("RGBA").resize((76, 76), Image.Resampling.LANCZOS)
        mask = Image.new("L", (76, 76), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, 76, 76), radius=16, fill=255)
        c.paste(icon, (pad_x, 480), mask)

    brand_f = get_font(FONT_BOLD, 34)
    url_f = get_font(FONT_MONO, 20)
    draw.text((pad_x + 96, 482), "OmniTool Hub", font=brand_f, fill=(248, 250, 252, 255))
    draw.text((pad_x + 96, 524), "omnitool.worldsneed.com", font=url_f, fill=(0, 242, 254, 235))

    pill_f = get_font(FONT_BOLD, 21)
    badge_txt = "ZERO SERVER UPLOADS  •  100% FREE"
    pb = draw.textbbox((0, 0), badge_txt, font=pill_f)
    pw = pb[2] - pb[0] + 54
    draw_rounded_box(c, (pad_x, 594, pad_x + pw, 638), radius=22, fill=(0, 242, 254, 34), outline=(0, 242, 254, 175), width=2)
    draw = ImageDraw.Draw(c)
    draw.ellipse((pad_x + 18, 611, pad_x + 28, 621), fill=(0, 242, 254, 255))
    draw.text((pad_x + 38, 603), badge_txt, font=pill_f, fill=(165, 243, 252, 255))

    hero_f = get_font(FONT_BOLD, 74)
    cur_y = 670
    for line in wrap_text(draw, "Stop Uploading Private PDFs & Keys", hero_f, w - pad_x * 2):
        draw.text((pad_x, cur_y), line, font=hero_f, fill=(248, 250, 252, 255))
        cur_y += 84

    # High-contrast 0 KB vs Other Sites pills cleanly inside center square
    row_y = cur_y + 26
    draw_rounded_box(c, (pad_x, row_y, w - pad_x, row_y + 76), radius=16, fill=(32, 14, 22, 235), outline=(244, 63, 94, 140), width=2)
    draw = ImageDraw.Draw(c)
    draw_vector_status_icon(draw, pad_x + 34, row_y + 38, False)
    rf = get_font(FONT_BOLD, 28)
    draw.text((pad_x + 68, row_y + 21), "Other Sites: Upload files to unknown servers", font=rf, fill=(254, 205, 211, 255))

    row_y2 = row_y + 96
    draw_rounded_box(c, (pad_x, row_y2, w - pad_x, row_y2 + 86), radius=16, fill=(10, 28, 40, 245), outline=(0, 242, 254, 195), width=2)
    draw = ImageDraw.Draw(c)
    draw_vector_status_icon(draw, pad_x + 34, row_y2 + 43, True)
    gf = get_font(FONT_BOLD, 30)
    draw.text((pad_x + 68, row_y2 + 24), "OmniTool Hub: 0 KB Uploaded (Runs Offline)", font=gf, fill=(167, 243, 208, 255))

    # Mini real UI preview strip at bottom of 1:1 square
    if pdf_path.exists():
        place_framed_screenshot(c, pdf_path, (pad_x, row_y2 + 112, w - pad_x, 1455), url_label="49 suites  •  85+ free browser tools")

    c.convert("RGB").save(out_dir / "omnitool_cover_reels_9x16.png", quality=95)

    # 2. LinkedIn / YouTube / X Thumbnail (1920x1080)
    tw, th = 1920, 1080
    t = create_base_canvas(tw, th)
    td = ImageDraw.Draw(t)
    lx = 86

    if icon_path.exists():
        icon = Image.open(icon_path).convert("RGBA").resize((68, 68), Image.Resampling.LANCZOS)
        mask = Image.new("L", (68, 68), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, 68, 68), radius=14, fill=255)
        t.paste(icon, (lx, 86), mask)

    td.text((lx + 86, 86), "OmniTool Hub", font=get_font(FONT_BOLD, 34), fill=(248, 250, 252, 255))
    td.text((lx + 86, 128), "omnitool.worldsneed.com", font=get_font(FONT_MONO, 20), fill=(0, 242, 254, 235))

    tag_txt = "WHY USE OMNITOOL INSTEAD OF OTHER SITES?"
    tb_font = get_font(FONT_BOLD, 20)
    tb = td.textbbox((0, 0), tag_txt, font=tb_font)
    draw_rounded_box(t, (lx, 210, lx + tb[2] - tb[0] + 48, 254), radius=22, fill=(0, 242, 254, 34), outline=(0, 242, 254, 175), width=2)
    td = ImageDraw.Draw(t)
    td.ellipse((lx + 16, 227, lx + 26, 237), fill=(0, 242, 254, 255))
    td.text((lx + 36, 220), tag_txt, font=tb_font, fill=(165, 243, 252, 255))

    big_t = get_font(FONT_BOLD, 82)
    cy = 290
    for line in ["0 KB Uploaded.", "49 Free Suites."]:
        td.text((lx, cy), line, font=big_t, fill=(0, 242, 254, 255) if "0 KB" in line else (248, 250, 252, 255))
        cy += 96

    sub_t = get_font(FONT_SEMI, 34)
    cy += 16
    for line in wrap_text(td, "PDF Sign & Redact, JWT Debugger & Formatters running 100% offline in your browser.", sub_t, 820):
        td.text((lx, cy), line, font=sub_t, fill=(203, 213, 225, 255))
        cy += 44

    # Comparison badges bottom-left
    by = cy + 44
    draw_rounded_box(t, (lx, by, lx + 780, by + 68), radius=14, fill=(32, 14, 22, 235), outline=(244, 63, 94, 145), width=2)
    td = ImageDraw.Draw(t)
    draw_vector_status_icon(td, lx + 32, by + 34, False)
    td.text((lx + 62, by + 18), "Other sites: Server uploads, popups & login walls", font=get_font(FONT_BOLD, 25), fill=(254, 205, 211, 255))

    by2 = by + 84
    draw_rounded_box(t, (lx, by2, lx + 780, by2 + 72), radius=14, fill=(10, 28, 40, 245), outline=(0, 242, 254, 195), width=2)
    td = ImageDraw.Draw(t)
    draw_vector_status_icon(td, lx + 32, by2 + 36, True)
    td.text((lx + 62, by2 + 19), "OmniTool Hub: Private, Instant & Works Without Wi-Fi", font=get_font(FONT_BOLD, 25), fill=(167, 243, 208, 255))

    # Right column crisp showcase frames
    if dash_path.exists():
        place_framed_screenshot(t, dash_path, (960, 120, tw - 76, 610), url_label="omnitool.worldsneed.com")
    if pdf_path.exists():
        place_framed_screenshot(t, pdf_path, (1040, 480, tw - 76, th - 84), url_label="/tool/pdf-editor-suite", glow_color=(16, 185, 129, 115))

    t.convert("RGB").save(out_dir / "omnitool_thumbnail_16x9.png", quality=95)
    print(f"  Generated covers in {out_dir}")


if __name__ == "__main__":
    asyncio.run(main())
