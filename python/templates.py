"""
templates.py : éléments graphiques avancés et gabarits « orientés message ».

Éléments : cartes flottantes (inclinaison, ombre portée, trombone), barre de contact,
QR code, logo, pastilles d'atouts.

Gabarits verticaux :
- « hook » : question accrocheuse, cartes de réponse autour du portrait, barre de contact ;
- « features » : titre centré, liste d'atouts en pastilles, portrait à droite ;
- « split » : écran partagé clair / sombre, portrait à cheval, options et barre de contact.
"""
from pathlib import Path
import re
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from graphic_engine import (
    ASSETS_DIR, WHITE, BASE, DEFAULT_TAGS, LIGHT_STYLES,
    font, tw, tracked_len, draw_tracked, wrap, mix, rgba, rounded_box, paste_layer, icon, ellipsize, pill, pill_size, draw_footer,
    add_radial, add_linear, load_avatar, scale_to, fit_avatar, palette, paint_background, compose, bottom_scrim,
    _brand, _frame, STYLES, styled, hex_rgb, polygon_aa, FONTS_DIR as FONTS_DIR_T, LOGO_ON_DARK,
)

FEATURE_ICONS = ["shield", "zap", "chart"]
DEFAULT_FEATURES = ["Audit de sécurité complet", "Applications web et mobiles", "Agents IA sur mesure"]
DARK = (17, 24, 39)

# Couleurs « post-it » des cartes sur fond clair, puis sur fond sombre
CARD_COLORS_LIGHT = [(254, 232, 140), (170, 240, 212), (255, 255, 255)]
CARD_ANGLES = [-7, 6, -4]

# ─────────────────────────────────────────────────────────────────────────────
# Éléments
# ─────────────────────────────────────────────────────────────────────────────

def load_logo(name, max_w, max_h):
    if not name:
        return None
    p = ASSETS_DIR / Path(name).name
    if LOGO_ON_DARK.get():
        light = p.with_name(p.stem + "_white" + p.suffix)
        if light.is_file():
            p = light
    if not p.is_file():
        return None
    try:
        im = Image.open(p).convert("RGBA")
    except OSError:
        return None
    bbox = im.getchannel("A").getbbox()
    return scale_to(im.crop(bbox) if bbox else im, int(max_w), int(max_h))


def drop_shadow(layer, blur, strength=0.3, color=(15, 23, 42)):
    sh = Image.new("RGBA", layer.size, rgba(color))
    sh.putalpha(layer.getchannel("A").point(lambda v: int(v * strength)))
    return sh.filter(ImageFilter.GaussianBlur(blur))


def floating_card(img, cx, cy, width, text, f, bg, fg, angle=0, clip=False, radius_frac=0.05, max_lines=4):
    """Carte type post-it : texte, coins arrondis, inclinaison, ombre portée. Renvoie sa hauteur."""
    pad = f.size * 0.85
    lines = wrap(f, text, width - 2 * pad)[:max_lines]
    lh = f.size * 1.22
    w, h = int(width), int(len(lines) * lh + 2 * pad)
    margin = int(max(w, h) * 0.3)
    layer = Image.new("RGBA", (w + 2 * margin, h + 2 * margin), (0, 0, 0, 0))
    rounded_box(layer, (margin, margin, margin + w, margin + h), w * radius_frac, fill=rgba(bg))
    d = ImageDraw.Draw(layer)
    for i, ln in enumerate(lines):
        d.text((margin + pad, margin + pad + i * lh + lh / 2), ln, font=f, fill=fg, anchor="lm")
    if clip:
        icon(layer, "clip", margin + w * 0.8, margin + f.size * 0.2, f.size * 1.9, (148, 156, 170), weight=0.07)
    layer = layer.rotate(angle, resample=Image.BICUBIC)
    paste_layer(img, drop_shadow(layer, f.size * 0.7, 0.28), cx - layer.width / 2 + f.size * 0.2,
                cy - layer.height / 2 + f.size * 0.6)
    paste_layer(img, layer, cx - layer.width / 2, cy - layer.height / 2)
    return h


def card_height(f, text, width, max_lines=4):
    pad = f.size * 0.85
    return len(wrap(f, text, width - 2 * pad)[:max_lines]) * f.size * 1.22 + 2 * pad


def qr_image(data, size, fg=(17, 17, 17), bg=WHITE):
    import qrcode
    q = qrcode.QRCode(border=1, error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10)
    q.add_data(data)
    q.make(fit=True)
    return q.make_image(fill_color=fg, back_color=bg).convert("RGBA").resize((int(size), int(size)), Image.NEAREST)


def contact_bar(img, box, items, size, bg, fg, qr_data=None):
    """Barre arrondie avec icônes (site, téléphone, LinkedIn) réparties sur la largeur."""
    x0, y0, x1, y1 = box
    h = y1 - y0
    shadow = Image.new("RGBA", (int(x1 - x0) + 80, int(h) + 80), (0, 0, 0, 0))
    rounded_box(shadow, (40, 40, 40 + x1 - x0, 40 + h), h / 2, fill=rgba(bg))
    paste_layer(img, drop_shadow(shadow, h * 0.25, 0.22), x0 - 40, y0 - 40 + h * 0.12)
    rounded_box(img, box, min(h / 2, h * 0.5), fill=rgba(bg))

    right = x1 - h * 0.35
    if qr_data:
        qs = h * 0.78
        qr = qr_image(qr_data, qs)
        rounded_box(img, (x1 - h * 0.11 - qs - 4, y0 + (h - qs) / 2 - 4, x1 - h * 0.11 + 4, y0 + (h + qs) / 2 + 4),
                    8, fill=rgba(WHITE))
        paste_layer(img, qr, x1 - h * 0.11 - qs, y0 + (h - qs) / 2)
        right = x1 - h * 0.11 - qs - h * 0.3

    items = [(ic, t) for ic, t in items if t]
    left, cy = x0 + h * 0.3, y0 + h / 2
    avail = right - left
    while True:
        f = font("medium", size)
        dot = size * 1.9
        widths = [dot + size * 0.55 + tw(f, t) for _, t in items]
        if sum(widths) + size * 1.2 * (len(items) - 1) <= avail or size < 10:
            break
        size *= 0.93
    if not items:
        return
    gap = (avail - sum(widths)) / (len(items) - 1) if len(items) > 1 else 0
    x = left if len(items) > 1 else left + (avail - widths[0]) / 2
    d = ImageDraw.Draw(img)
    for (ic, t), w in zip(items, widths):
        rounded_box(img, (x, cy - dot / 2, x + dot, cy + dot / 2), dot / 2, fill=rgba(mix(bg, fg, .16)))
        icon(img, ic, x + dot / 2, cy, dot * 0.55, fg)
        d.text((x + dot + size * 0.55, cy), t, font=f, fill=fg, anchor="lm")
        x += w + gap


def _contact_items(cfg):
    site = cfg.get("website") or cfg.get("signature") or ""
    site = site.replace("https://", "").replace("http://", "").rstrip("/")
    linkedin = cfg.get("linkedin") or ""
    return [("globe", site), ("phone", cfg.get("phone") or ""), ("linkedin", linkedin and f"in/{linkedin}")]

def series_badge(img, x, y, cfg, pal, S, align="center", max_w=None):
    """Badge de série : nom en capitales sur l'accent, numéro dans une pastille claire.
    x est le centre (align="center") ou le bord gauche. Renvoie le bas du badge (y si pas de série)."""
    name = (cfg.get("series") or "").strip().upper()
    if not name:
        return y
    num = cfg.get("series_number")
    num_txt = f"N°{num}" if num else ""
    acc = pal["accent"]

    def measure(size):
        f = font("bold", size)
        tracking, h, pad = f.size * 0.12, int(f.size * 2.3), int(f.size * 1.0)
        num_w = int(tw(f, num_txt) + f.size * 1.3) if num else 0
        inset = int(h * 0.14)
        w = int(pad * 2 + tracked_len(f, name, tracking) + (num_w + inset - pad * 0.35 if num else 0))
        return f, tracking, h, pad, num_w, inset, w

    size = S * 0.025
    f, tracking, h, pad, num_w, inset, w = measure(size)
    while max_w and w > max_w and size > S * 0.015:  # trop large : on réduit plutôt que de déborder
        size *= 0.95
        f, tracking, h, pad, num_w, inset, w = measure(size)
    left = int(x - w / 2) if align == "center" else int(x)

    rounded_box(img, (left, y, left + w, y + h), h / 2, fill=rgba(acc))
    d = ImageDraw.Draw(img)
    draw_tracked(d, left + pad, y + h / 2, name, f, pal.get("on_accent", WHITE), tracking)
    if num:
        nx1 = left + w - inset
        nx0 = nx1 - num_w
        rounded_box(img, (nx0, y + inset, nx1, y + h - inset), (h - 2 * inset) / 2, fill=rgba(WHITE))
        d.text(((nx0 + nx1) / 2, y + h / 2), num_txt, font=f, fill=mix(acc, (0, 0, 0), .15), anchor="mm")
    return y + h


def header(img, cfg, pal, W, S, top, align="center", x=0, fg=None):
    """Logo du profil (ou nom à défaut) en haut du visuel, puis le badge de série éventuel.
    Renvoie l'ordonnée sous l'en-tête."""
    logo = load_logo(cfg.get("logo"), W * 0.3, S * 0.07)
    if logo:
        paste_layer(img, logo, (W - logo.width) / 2 if align == "center" else x, top)
        bottom = top + logo.height
    else:
        f = font("semibold", S * 0.03)
        name, _ = _brand(cfg)
        d = ImageDraw.Draw(img)
        if align == "center":
            d.text((W / 2, top + f.size / 2), name, font=f, fill=fg or pal["fg"], anchor="mm")
        else:
            d.text((x, top + f.size / 2), name, font=f, fill=fg or pal["fg"], anchor="lm")
        bottom = top + f.size
    if cfg.get("series"):
        bottom = series_badge(img, W / 2 if align == "center" else x, bottom + S * 0.03, cfg, pal, S, align)
    return bottom + S * 0.035


def luminance(c):
    """Luminance relative approximative (0 = noir, 1 = blanc)."""
    return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255


def common_size(texts, weight, start, minimum, avail):
    """Plus grande taille (<= start) à laquelle tous les textes tiennent dans avail (sinon minimum)."""
    size = start
    while size > minimum and any(tw(font(weight, size), t) > avail for t in texts):
        size *= 0.95
    return max(size, minimum)


def feature_chip(img, x, y, w, h, text, icon_name, pal, light, size=None):
    """Pastille d'atout : icône dans un rond teinté, texte, ombre douce."""
    bg = WHITE if light else pal["surface"]
    fg = (17, 17, 17) if light else pal["on_surface"]
    pad = int(h * 0.6)
    layer = Image.new("RGBA", (int(w) + 2 * pad, int(h) + 2 * pad), (0, 0, 0, 0))
    rounded_box(layer, (pad, pad, pad + w, pad + h), h / 2, fill=rgba(bg))
    paste_layer(img, drop_shadow(layer, h * 0.2, 0.2), x - pad, y - pad + h * 0.12)
    rounded_box(img, (x, y, x + w, y + h), h / 2, fill=rgba(bg),
                outline=rgba(mix(bg, pal["accent"], .3)), width=max(1, h * 0.025))
    d = h * 0.68
    cx, cy = x + h * 0.16 + d / 2, y + h / 2
    tint = mix(pal["accent"], WHITE, .82) if light else mix(pal["accent"], bg, .55)
    rounded_box(img, (cx - d / 2, cy - d / 2, cx + d / 2, cy + d / 2), d / 2, fill=rgba(tint))
    icon(img, icon_name, cx, cy, d * 0.52, pal.get("accent_text", pal["accent"]) if light else WHITE)
    tx = cx + d / 2 + h * 0.28
    avail = x + w - h * 0.35 - tx
    f = font("semibold", size or h * 0.34)
    ImageDraw.Draw(img).text((tx, cy), ellipsize(f, text, avail), font=f, fill=fg, anchor="lm")


def chip_text_room(w, h):
    """Largeur disponible pour le texte d'une pastille (même calcul que feature_chip)."""
    return w - h * 0.16 - h * 0.68 - h * 0.28 - h * 0.35


def cta_note(img, x, bottom, text, site, pal, S, max_w=None):
    """Invitation sobre en bas à gauche : barre d'accent, phrase, site."""
    room = (max_w or S) - S * 0.03
    f1 = font("semibold", common_size([text], "semibold", S * 0.033, S * 0.024, room))
    f2 = font("mono", S * 0.024)
    text = ellipsize(f1, text, room)
    h = f1.size * 1.35 + f2.size * 1.5
    top = bottom - h
    rounded_box(img, (x, top, x + S * 0.008, bottom), S * 0.004, fill=rgba(pal["accent"]))
    d = ImageDraw.Draw(img)
    d.text((x + S * 0.03, top + f1.size * 0.65), text, font=f1, fill=pal["fg"], anchor="lm")
    if site:
        d.text((x + S * 0.03, top + f1.size * 1.35 + f2.size * 0.75), site, font=f2, fill=pal["muted"], anchor="lm")


def _site(cfg):
    site = cfg.get("website") or cfg.get("signature") or ""
    return site.replace("https://", "").replace("http://", "").rstrip("/")

# ─────────────────────────────────────────────────────────────────────────────
# Gabarit « hook » : question + cartes de réponse
# ─────────────────────────────────────────────────────────────────────────────

@styled
def render_hook(slug, cfg, W, H):
    pal = palette(slug, cfg)
    S = min(W, H)
    m = int(W * 0.07)
    name, _ = _brand(cfg)
    cards = [c for c in (cfg.get("cards") or []) if c.strip()][:3]
    light = slug in LIGHT_STYLES

    # Portrait : bas du visuel, légèrement à gauche pour laisser la place à la note latérale
    raw = load_avatar(cfg.get("avatar_path"))
    av = fit_avatar(raw, int(W * 0.7), int(H * (0.47 if W / H > 0.9 else 0.5)))
    ax, ay = int(W * 0.44 - av.width / 2), H - av.height

    img = Image.new("RGBA", (W, H), rgba(pal["bg"]))
    paint_background(slug, img, dict(pal=pal, kind="tall", S=S, mx=m, avatar_box=(ax, ay, av.width, av.height)))
    paste_layer(img, av, ax, ay)
    bottom_scrim(img, pal["bg"], height_frac=0.16, strength=0.55)

    head_top = header(img, cfg, pal, W, S, int(m * 0.8))

    # Accroche centrée
    parts = [dict(type="title", text=cfg.get("title") or name, weight="black", light=light, prio=0)]
    compose(img, parts, (m, head_top, W - m, ay + av.height * 0.04), "tall", S, pal, valign="center",
            align="center")

    # Barre de contact
    bar_h = S * (0.11 if cfg.get("qr") else 0.082)
    bar = (m, H - m * 0.7 - bar_h, W - m, H - m * 0.7)
    site = (cfg.get("website") or cfg.get("signature") or "")
    qr_data = (site if site.startswith("http") else f"https://{site}") if cfg.get("qr") and site else None

    # Cartes de réponse autour du portrait (par-dessus : effet de profondeur)
    f_card = font("semibold", S * 0.034)
    cw = W * 0.3
    spots = [(W * 0.2, ay + av.height * 0.2), (W * 0.8, ay + av.height * 0.1), (W * 0.8, ay + av.height * 0.45)]
    colors = CARD_COLORS_LIGHT if light else [pal["surface"], mix(pal["accent"], WHITE, .55), WHITE]
    for i, text in enumerate(cards):
        cx, cy = spots[i]
        cx = min(max(cx, m * 0.4 + cw / 2), W - m * 0.4 - cw / 2)
        fg = (17, 17, 17) if (light or i) else pal["on_surface"]
        floating_card(img, cx, cy, cw, text, f_card, colors[i % 3], fg, CARD_ANGLES[i], clip=(i == 0 and light))

    # Note latérale (sous-titre), à droite du portrait, si la place est libre
    if cfg.get("subtitle") and len(cards) < 3:
        note_top = ay + av.height * (0.42 if len(cards) >= 2 else 0.3)
        nx0 = W * 0.66
        compose(img, [dict(type="text", text=cfg["subtitle"], prio=0)], (nx0, note_top, W - m * 0.8, bar[1] - S * 0.03),
                "content", W, dict(pal, muted=pal["fg"]), valign="top")

    contact_bar(img, bar, _contact_items(cfg), S * 0.026, pal.get("bar", pal["surface"]),
                pal.get("on_bar", pal["on_surface"]), qr_data)
    return img.convert("RGB")


# ─────────────────────────────────────────────────────────────────────────────
# Gabarit « features » : liste d'atouts (inspiré de Pandar)
# ─────────────────────────────────────────────────────────────────────────────

@styled
def render_features(slug, cfg, W, H):
    pal = palette(slug, cfg)
    S = min(W, H)
    m = int(W * 0.07)
    light = slug in LIGHT_STYLES
    items = [c for c in (cfg.get("cards") or []) if c.strip()][:3] or DEFAULT_FEATURES

    raw = load_avatar(cfg.get("avatar_path"))
    av = fit_avatar(raw, int(W * 0.6), int(H * (0.55 if W / H > 0.9 else 0.6)))
    ax, ay = W - av.width + int(W * 0.03), H - av.height

    img = Image.new("RGBA", (W, H), rgba(pal["bg"]))
    paint_background(slug, img, dict(pal=pal, kind="tall", S=S, mx=m, avatar_box=(ax, ay, av.width, av.height)))
    paste_layer(img, av, ax, ay)

    # Place réservée aux pastilles et à l'invitation : le titre s'adapte à ce qui reste
    ch, gap, cw = S * 0.088, S * 0.026, W * 0.5
    note_h = S * 0.12
    total = len(items) * ch + (len(items) - 1) * gap
    chips_top_max = H - m - note_h - S * 0.05 - total

    head_top = header(img, cfg, pal, W, S, int(m * 0.8))
    parts = [dict(type="title", text=cfg.get("title") or _brand(cfg)[0], weight="black", light=light, prio=0)]
    if cfg.get("subtitle"):
        parts.append(dict(type="text", text=cfg["subtitle"], prio=3))
    text_box_bottom = min(ay - S * 0.015, chips_top_max - S * 0.05)  # au-dessus du portrait
    _, text_bottom = compose(img, parts, (m, head_top, W - m, text_box_bottom), "tall", S, pal,
                             valign="top", align="center")

    # Pastilles d'atouts, colonne de gauche, légèrement décalées pour la profondeur
    size = common_size(items, "semibold", ch * 0.34, ch * 0.26, chip_text_room(cw, ch))
    y = min(max(text_bottom + S * 0.06, ay + av.height * 0.14), chips_top_max)
    for i, text in enumerate(items):
        feature_chip(img, m + (i % 2) * S * 0.025, y, cw, ch, text, FEATURE_ICONS[i % 3], pal, light, size)
        y += ch + gap

    # Invitation : celle du visuel, sinon celle du style (ex. « Commencer gratuitement » pour CodeBox)
    cta = cfg.get("cta") or STYLES.get(slug, {}).get("cta", ("Discutons de votre projet",))[0]
    cta_note(img, m, H - m, cta, _site(cfg), pal, S, max_w=ax - m)
    return img.convert("RGB")

# ─────────────────────────────────────────────────────────────────────────────
# Gabarit « split » : écran partagé (inspiré de Marathon)
# ─────────────────────────────────────────────────────────────────────────────

@styled
def render_split(slug, cfg, W, H):
    pal = palette(slug, cfg)
    S = min(W, H)
    m = int(W * 0.07)
    acc = pal["accent"]
    left_w = int(W * 0.4)
    options = [c for c in (cfg.get("cards") or []) if c.strip()][:3]

    # Panneau droit sombre (dégradé d'accent), panneau gauche clair teinté
    img = Image.new("RGBA", (W, H), rgba(DARK if slug in LIGHT_STYLES else pal["bg"]))
    add_linear(img, acc, 0.55, start=0.35)
    add_radial(img, W * 0.95, H * 0.9, max(W, H) * 0.6, acc, 0.35)
    rounded_box(img, (0, 0, left_w, H), 0, fill=rgba(mix(acc, WHITE, .86)))
    pal_r = dict(pal, fg=WHITE, muted=(203, 213, 225), accent_text=mix(acc, WHITE, .5), kicker=mix(acc, WHITE, .5))

    # Portrait à cheval sur les deux panneaux
    raw = load_avatar(cfg.get("avatar_path"))
    av = fit_avatar(raw, int(W * 0.5), int(H * 0.64))
    ax, ay = int(W * 0.3 - av.width / 2), H - av.height
    paste_layer(img, av, ax, ay)

    # Badge de série dans le panneau droit, au-dessus de l'accroche (le panneau gauche est trop étroit)
    tok = LOGO_ON_DARK.set(False)
    header(img, dict(cfg, series=None), pal, W, S, int(m * 0.8), align="left", x=m, fg=(17, 17, 17))
    LOGO_ON_DARK.reset(tok)
    site = _site(cfg)
    if site:
        f = font("mono", S * 0.024)
        x = W - m - tw(f, site) - f.size * 1.55
        draw_footer(img, x, m * 0.8 + S * 0.035, [("globe", site)], f, WHITE, W)

    # Accroche : graisse légère, mots clés en **gras**
    x0 = left_w + int(W * 0.06)
    title_top = H * 0.14
    if cfg.get("series"):
        title_top = max(title_top, series_badge(img, x0, H * 0.115, cfg, pal, S, align="left", max_w=W - m - x0)
                        + S * 0.03)
    parts = [dict(type="title", text=cfg.get("title") or _brand(cfg)[0], weight="bold", light=True, prio=0)]
    if cfg.get("subtitle") and not options:
        parts.append(dict(type="text", text=cfg["subtitle"], prio=3))
    _, tb = compose(img, parts, (x0, title_top, W - m, H * (0.46 if options else 0.7)), "tall", S, pal_r,
                    valign="center")

    # Options : pastilles pleines d'accent, empilées
    oh, gap = S * 0.1, S * 0.03
    ox0 = int(W * 0.5)
    y = max(tb + S * 0.06, H * 0.5)
    room = (W - m - ox0) - oh * 0.2 - oh * 0.62 - oh * 0.25 - oh * 0.3
    f = font("semibold", common_size(options, "semibold", S * 0.034, S * 0.028, room))
    lead = f.size * 1.2
    opt_bg = mix(acc, WHITE, .2)
    # Texte foncé sur un accent clair (vert lime, jaune…), blanc sinon
    opt_fg = (17, 17, 17) if luminance(opt_bg) > 0.6 else WHITE
    for i, text in enumerate(options):
        # Option trop longue : deux lignes et pastille plus haute plutôt qu'une troncature
        lines = wrap(f, text, room)[:2]
        h = oh if len(lines) == 1 else oh + lead
        rounded_box(img, (ox0, y, W - m, y + h), oh * 0.3, fill=rgba(opt_bg))
        d = oh * 0.62
        cx, cy = ox0 + oh * 0.2 + d / 2, y + h / 2
        rounded_box(img, (cx - d / 2, cy - d / 2, cx + d / 2, cy + d / 2), d / 2, fill=rgba(mix(acc, (0, 0, 0), .35)))
        icon(img, FEATURE_ICONS[i % 3], cx, cy, d * 0.52, WHITE)
        tx = cx + d / 2 + oh * 0.25
        for j, ln in enumerate(lines):
            ly = cy + (j - (len(lines) - 1) / 2) * lead
            ImageDraw.Draw(img).text((tx, ly), ellipsize(f, ln, room), font=f, fill=opt_fg, anchor="lm")
        y += h + gap

    bar_h = S * 0.082
    contact_bar(img, (m, H - m * 0.7 - bar_h, W - m, H - m * 0.7), _contact_items(cfg), S * 0.026,
                mix(acc, WHITE, .9), (17, 17, 17))
    return img.convert("RGB")

LAYOUTS = {"hook": render_hook, "features": render_features, "split": render_split}


# ─── Gabarit « Éditorial bulles » ──────────────────────────────────────────────
# Fond papier texturé, titre serré en gris, mots en italique et marque en pastille,
# atouts cochés, personnage sur un halo, bulles de discussion, bouton contour en bas.

GEIST = FONTS_DIR_T / "Geist.ttf"
SERIF_ITALIC = FONTS_DIR_T / "InstrumentSerif-Italic.ttf"
_GEIST_WEIGHTS = {"regular": b"Regular", "medium": b"Medium", "semibold": b"SemiBold", "bold": b"Bold"}


@lru_cache(maxsize=128)
def geist(weight: str, size: int):
    if not GEIST.exists():
        return font("semibold" if weight in ("semibold", "bold") else "medium", size)
    f = ImageFont.truetype(str(GEIST), max(8, int(size)))
    f.set_variation_by_name(_GEIST_WEIGHTS.get(weight, b"Medium"))
    return f


@lru_cache(maxsize=64)
def serif_italic(size: int):
    if not SERIF_ITALIC.exists():
        return font("medium", size)
    return ImageFont.truetype(str(SERIF_ITALIC), max(8, int(size)))


def _paper(W, H, seed=7):
    """Papier chaud légèrement granuleux, lumière douce en haut."""
    import random
    rnd = random.Random(seed)
    base = Image.new("RGBA", (W, H), (241, 238, 232, 255))
    small = Image.new("L", (W // 3, H // 3))
    small.putdata([rnd.randint(118, 138) for _ in range(small.width * small.height)])
    grain = small.resize((W, H), Image.BILINEAR)
    noise = Image.new("RGBA", (W, H), (60, 50, 40, 0))
    noise.putalpha(grain.point(lambda v: max(0, v - 118)))
    base.alpha_composite(noise)
    add_radial(base, W * 0.5, H * 0.05, max(W, H) * 0.7, WHITE, 0.55)
    return base


def _tracked_text(d, x, y, text, f, fill, tracking):
    for ch in text:
        d.text((x, y), ch, font=f, fill=fill, anchor="ls")
        x += f.getlength(ch) + tracking
    return x


def _tracked_width(f, text, tracking):
    return sum(f.getlength(c) for c in text) + tracking * max(0, len(text) - 1)


def _rich_line(text):
    """Segments d'une ligne : texte normal, __italique__ (serif) ou ==pastille== (marque)."""
    out, pos = [], 0
    for m in re.finditer(r"__(.+?)__|==(.+?)==|\*\*(.+?)\*\*", text):
        if m.start() > pos:
            out.append(("n", text[pos:m.start()]))
        out.append(("i", m.group(1)) if m.group(1) else ("p", m.group(2)) if m.group(2) else ("n", m.group(3)))
        pos = m.end()
    if pos < len(text):
        out.append(("n", text[pos:]))
    return out


def _measure_rich(segs, size):
    f_n, f_i = geist("medium", size), serif_italic(size * 1.12)
    track = -size * 0.045
    total = 0
    for kind, t in segs:
        if kind == "i":
            total += f_i.getlength(t)
        elif kind == "p":
            total += geist("medium", size * 0.82).getlength(t) + size * 0.7
        else:
            total += _tracked_width(f_n, t, track)
    return total


def _draw_rich(img, segs, cx, y, size, ink, accent):
    d = ImageDraw.Draw(img)
    f_n, f_i = geist("medium", size), serif_italic(size * 1.12)
    track = -size * 0.045
    x = cx - _measure_rich(segs, size) / 2
    for kind, t in segs:
        if kind == "i":
            d.text((x, y), t, font=f_i, fill=ink, anchor="ls")
            x += f_i.getlength(t)
        elif kind == "p":
            fp = geist("medium", size * 0.82)
            pw, ph = fp.getlength(t) + size * 0.55, size * 1.02
            top = y - size * 0.82
            rounded_box(img, (x + size * 0.08, top, x + size * 0.08 + pw, top + ph), ph / 2, fill=rgba(accent),
                        outline=rgba(mix(accent, (0, 0, 0), .25)), width=max(1, int(size * 0.03)))
            ImageDraw.Draw(img).text((x + size * 0.08 + pw / 2, top + ph / 2), t, font=fp,
                                     fill=(17, 24, 39) if luminance(accent) > 0.55 else WHITE, anchor="mm")
            x += pw + size * 0.15
        else:
            x = _tracked_text(d, x, y, t, f_n, ink, track) + track * -1


def _bubble(img, x, y, text, S, align="left", icon_logo=None, thought=False):
    """Bulle de discussion blanche à contour fin ; « pensée » : petits ronds de traîne."""
    f = geist("medium", S * 0.026)
    lines = wrap(f, text, S * 0.22)[:3]
    lh = f.size * 1.25
    tw_ = max(f.getlength(l) for l in lines)
    pad_x, pad_y = f.size * 0.9, f.size * 0.6
    w, h = tw_ + pad_x * 2, lh * len(lines) + pad_y * 2 - (lh - f.size)
    if align == "right":
        x -= w
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    rounded_box(layer, (x, y, x + w, y + h), min(h / 2, f.size * 1.2), fill=rgba(WHITE),
                outline=rgba((40, 40, 40)), width=max(1, int(S * 0.0016)))
    d = ImageDraw.Draw(layer)
    for i, l in enumerate(lines):
        d.text((x + w / 2, y + pad_y + f.size * 0.85 + i * lh), l, font=f, fill=(40, 40, 40), anchor="ms")
    if thought:
        for k, r in enumerate((S * 0.011, S * 0.0065)):
            cx_, cy_ = x - S * 0.012 - k * S * 0.018, y + h + S * 0.008 + k * S * 0.014
            d.ellipse([cx_ - r, cy_ - r, cx_ + r, cy_ + r], fill=rgba(WHITE), outline=rgba((40, 40, 40)),
                      width=max(1, int(S * 0.0016)))
    img.alpha_composite(drop_shadow(layer, S * 0.01, 0.12))
    img.alpha_composite(layer)
    if icon_logo is not None:
        lx = x - icon_logo.width - S * 0.018
        paste_layer(img, icon_logo, lx, y + (h - icon_logo.height) / 2)
    return (x, y, w, h)


@styled
def render_editorial(slug, cfg, W, H):
    LOGO_ON_DARK.set(False)
    pal = palette(slug, cfg)
    S = min(W, H)
    acc = hex_rgb(cfg.get("accent_color")) or pal["accent"]
    ink, soft = (34, 34, 34), (92, 92, 92)
    img = _paper(W, H)
    m = int(W * 0.09)

    # En-tête : logo de la marque en haut à gauche
    logo = load_logo(cfg.get("logo"), W * 0.24, S * 0.045)
    if logo:
        paste_layer(img, logo, m, int(H * 0.06))
    d = ImageDraw.Draw(img)

    # Étincelle décorative
    sx, sy, sr = W * 0.82, H * 0.17, S * 0.022
    polygon_aa(img, [(sx, sy - sr), (sx + sr * 0.18, sy - sr * 0.18), (sx + sr, sy), (sx + sr * 0.18, sy + sr * 0.18),
                     (sx, sy + sr), (sx - sr * 0.18, sy + sr * 0.18), (sx - sr, sy), (sx - sr * 0.18, sy - sr * 0.18)], acc)

    # Titre : lignes serrées, la seconde en gris plus doux ; sous-titre riche (italique, pastille)
    lines = [l.strip() for l in (cfg.get("title") or "").split("\n") if l.strip()][:3]
    avail = W - 2 * m
    if cfg.get("series"):
        series_badge(img, W / 2, H * 0.13, cfg, dict(pal, accent=acc), S)
    size = S * 0.092
    while size > S * 0.04 and any(_measure_rich(_rich_line(l), size) > avail for l in lines):
        size *= 0.95
    y = H * 0.25
    for i, l in enumerate(lines):
        _draw_rich(img, _rich_line(l), W / 2, y, size, ink if i % 2 == 0 else soft, acc)
        y += size * 1.02
    sub = (cfg.get("subtitle") or "").strip()
    if sub:
        ssize = size * 0.66
        while ssize > S * 0.03 and _measure_rich(_rich_line(sub), ssize) > avail:
            ssize *= 0.95
        y += ssize * 0.35
        _draw_rich(img, _rich_line(sub), W / 2, y, ssize, ink, acc)
        y += ssize * 0.9

    # Atouts : pastilles contour avec coche
    chips = [c for c in (cfg.get("cards") or []) if c.strip()][:3]
    if chips:
        fc = geist("medium", S * 0.024)
        ch_h = fc.size * 1.85
        widths = [fc.getlength(c) + fc.size * 2.6 for c in chips]
        gap = fc.size * 0.6
        while sum(widths) + gap * (len(widths) - 1) > avail and fc.size > S * 0.016:
            fc = geist("medium", fc.size * 0.94)
            ch_h = fc.size * 1.85
            widths = [fc.getlength(c) + fc.size * 2.6 for c in chips]
        x = W / 2 - (sum(widths) + gap * (len(widths) - 1)) / 2
        cy = y + S * 0.035
        chip_plan = (x, cy, fc, ch_h, widths, gap)
        y = cy + ch_h
    else:
        chip_plan = None

    def draw_chips():
        # Dessinées après le halo pour ne pas être voilées
        if not chip_plan:
            return
        x, cy, fc, ch_h, widths, gap = chip_plan
        for c, w in zip(chips, widths):
            rounded_box(img, (x, cy, x + w, cy + ch_h), ch_h / 2, fill=rgba((248, 246, 242)),
                        outline=rgba((70, 70, 70)), width=max(1, int(S * 0.0016)))
            ImageDraw.Draw(img).text((x + fc.size * 0.85, cy + ch_h / 2), c, font=fc, fill=ink, anchor="lm")
            ix = x + w - fc.size * 0.95
            rounded_box(img, (ix - fc.size * 0.5, cy + ch_h / 2 - fc.size * 0.5, ix + fc.size * 0.5, cy + ch_h / 2 + fc.size * 0.5),
                        fc.size * 0.5, fill=rgba((40, 40, 40)))
            icon(img, "check", ix, cy + ch_h / 2, fc.size * 0.62, WHITE)
            x += w + gap

    # Personnage en bas, centré, sur un halo chaud
    raw = load_avatar(cfg.get("avatar_path"))
    av = fit_avatar(raw, int(W * 0.78), int(H - y - H * 0.035))
    ax, ay = int((W - av.width) / 2), H - av.height
    halo_r = av.width * 0.36
    hx, hy = W / 2, ay + av.height * 0.27
    ring = Image.new("RGBA", img.size, (0, 0, 0, 0))
    rd = ImageDraw.Draw(ring)
    rd.ellipse([hx - halo_r * 1.25, hy - halo_r * 1.25, hx + halo_r * 1.25, hy + halo_r * 1.25],
               fill=rgba(mix(acc, (255, 236, 200), .7), 70))
    rd.ellipse([hx - halo_r, hy - halo_r, hx + halo_r, hy + halo_r], fill=rgba(mix(acc, (255, 240, 214), .8), 150))
    img.alpha_composite(ring.filter(ImageFilter.GaussianBlur(S * 0.03)))
    draw_chips()
    paste_layer(img, av, ax, ay)
    bottom_scrim(img, (241, 238, 232), height_frac=0.12, strength=0.35)

    # Bulles : la première avec la pastille du logo, la seconde « pensée »
    bubbles = [b for b in (cfg.get("bubbles") or []) if b.strip()][:2]
    mark = load_logo(cfg.get("logo"), S * 0.05, S * 0.035)
    if len(bubbles) > 0:
        _bubble(img, m + S * 0.06 + (mark.width if mark else 0), ay + av.height * 0.33, bubbles[0], S, icon_logo=mark)
    if len(bubbles) > 1:
        _bubble(img, W - m * 0.6, ay + av.height * 0.2, bubbles[1], S, align="right", thought=True)

    # Bouton contour : le site de la marque
    site = _site(cfg)
    if site:
        fb = geist("medium", S * 0.026)
        bw, bh = fb.getlength(site) + fb.size * 3.4, fb.size * 2.2
        bx, by = W / 2 - bw / 2, H - bh - H * 0.03
        rounded_box(img, (bx, by, bx + bw, by + bh), bh / 2, fill=rgba((20, 20, 20), 90),
                    outline=rgba(WHITE), width=max(1, int(S * 0.0016)))
        ImageDraw.Draw(img).text((bx + fb.size * 1.2, by + bh / 2), site, font=fb, fill=WHITE, anchor="lm")
        icon(img, "arrow_up_right", bx + bw - fb.size * 1.2, by + bh / 2, fb.size * 0.8, WHITE)
    return img.convert("RGB")


LAYOUTS["editorial"] = render_editorial
