#!/usr/bin/env python3
"""
Builds a new PDF by inserting backend module code screenshots
after page 11 (0-indexed 10) of the original PDF.
Layout: 2 screenshots per row, module header above each module's group.
"""

import os
import io
from PIL import Image as PILImage
import pypdf
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.lib import colors

# ── Config ──────────────────────────────────────────────────────────────────
ORIG_PDF    = "/Users/adel/Desktop/TarekRoshdy/Travel-Ease_FINAL.pdf"
OUTPUT_PDF  = "/Users/adel/Desktop/TarekRoshdy/Travel-Ease_WITH_CODE.pdf"
SHOTS_DIR   = "/Users/adel/Desktop/TarekRoshdy/code_screenshots"
INSERT_AFTER = 10   # 0-indexed; insert new pages after page index 10 (PDF page 11)

PAGE_W, PAGE_H = A4          # 595.28 × 841.89 pt
MARGIN_X = 50
MARGIN_Y = 50
USABLE_W = PAGE_W - 2 * MARGIN_X
IMG_GAP  = 12   # horizontal gap between 2 side-by-side images
COL_W    = (USABLE_W - IMG_GAP) / 2   # width available per image in a 2-col row

MAX_IMG_H = 320  # max height (pt) an image can occupy in a 2-col row
                 # if taller, it gets a full-width row

MODULES = ['bookings', 'destinations', 'guides', 'hotels',
           'payments', 'reviews', 'trips', 'users']
FILE_ORDER = ['model', 'routes', 'controller', 'service']

MODULE_LABELS = {
    'bookings':     'Bookings Module',
    'destinations': 'Destinations Module',
    'guides':       'Guides Module',
    'hotels':       'Hotels Module',
    'payments':     'Payments Module',
    'reviews':      'Reviews Module',
    'trips':        'Trips Module',
    'users':        'Users Module',
}

FILE_LABELS = {
    'model':      '.model.js  —  Data Model',
    'routes':     '.routes.js  —  Routes',
    'controller': '.controller.js  —  Controller',
    'service':    '.service.js  —  Service',
}

# ── Helpers ──────────────────────────────────────────────────────────────────

def get_screenshot_path(module, file_type):
    prefix = module.rstrip('s') if module in ('guides','reviews') else module[:-1]
    # More reliable: just look for the file directly
    for fname in os.listdir(SHOTS_DIR):
        if fname.startswith(f"{module}__") and file_type in fname:
            return os.path.join(SHOTS_DIR, fname)
    return None

def img_scaled(path, target_w, max_h=None):
    """Return (draw_w, draw_h) for an image scaled to target_w, respecting max_h."""
    img = PILImage.open(path)
    orig_w, orig_h = img.size
    scale = target_w / orig_w
    draw_w = target_w
    draw_h = orig_h * scale
    if max_h and draw_h > max_h:
        scale = max_h / orig_h
        draw_h = max_h
        draw_w = orig_w * scale
    return draw_w, draw_h

def header_height():
    """Height consumed by the section intro heading."""
    return 60

def module_header_height():
    return 36

def file_label_height():
    return 18

# ── Page builder ─────────────────────────────────────────────────────────────

def build_code_pdf():
    """
    Build a PDF containing just the code-screenshot pages.
    Returns the bytes of that PDF.
    """
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)

    def draw_section_intro():
        """First page: section title."""
        y = PAGE_H - MARGIN_Y - 10
        c.setFont("Helvetica-Bold", 16)
        c.setFillColorRGB(0.1, 0.1, 0.1)
        c.drawString(MARGIN_X, y, "2.2.3  Backend Module Source Code")
        y -= 24
        c.setFont("Helvetica", 11)
        c.setFillColorRGB(0.3, 0.3, 0.3)
        c.drawString(MARGIN_X, y,
            "The following pages show the source code for each of the 8 backend modules.")
        y -= 14
        c.drawString(MARGIN_X, y,
            "Each module contains: model.js, routes.js, controller.js, and service.js.")
        return y - 20   # return current y after the intro text

    def draw_module_header(y, module_name):
        """Draw a module section heading. Returns new y."""
        # thin rule
        c.setStrokeColorRGB(0.7, 0.2, 0.2)
        c.setLineWidth(1.2)
        c.line(MARGIN_X, y, PAGE_W - MARGIN_X, y)
        y -= 16
        c.setFont("Helvetica-Bold", 13)
        c.setFillColorRGB(0.55, 0.1, 0.1)
        c.drawString(MARGIN_X, y, module_name)
        y -= 8
        return y

    def draw_file_label(y, label, x=None):
        if x is None:
            x = MARGIN_X
        c.setFont("Helvetica-Oblique", 9)
        c.setFillColorRGB(0.4, 0.4, 0.4)
        c.drawString(x, y, label)
        return y - 14

    def new_page():
        c.showPage()
        return PAGE_H - MARGIN_Y

    # ── Gather all images and their scaled sizes ──────────────────────────
    # Structure: { module: [(path, file_type, draw_w, draw_h, is_wide), ...] }
    module_images = {}
    for mod in MODULES:
        entries = []
        for ft in FILE_ORDER:
            path = get_screenshot_path(mod, ft)
            if path is None:
                print(f"  WARNING: missing {mod} {ft}")
                continue
            # Try 2-col first
            dw2, dh2 = img_scaled(path, COL_W, max_h=MAX_IMG_H)
            # Try full-width
            dw1, dh1 = img_scaled(path, USABLE_W, max_h=420)
            # Decide: use 2-col unless image aspect ratio is very tall (h/w > 2.5 at 2-col)
            img = PILImage.open(path)
            orig_w, orig_h = img.size
            aspect = orig_h / orig_w
            use_full_width = (aspect > 2.5)
            entries.append((path, ft, dw2, dh2, dw1, dh1, use_full_width))
        module_images[mod] = entries

    # ── Layout pass ──────────────────────────────────────────────────────
    y = PAGE_H - MARGIN_Y
    first_page = True

    for mod_idx, mod in enumerate(MODULES):
        entries = module_images[mod]
        mod_label = MODULE_LABELS[mod]

        # Check if module header + first row fits; if not, new page
        # Estimate space needed for header
        needed = module_header_height() + 20
        if y - needed < MARGIN_Y + 50:
            y = new_page()

        if first_page:
            y = draw_section_intro()
            first_page = False

        y = draw_module_header(y, mod_label)

        # Now layout the 4 files in pairs
        # Group into rows of 2 (unless an image is full-width → its own row)
        i = 0
        while i < len(entries):
            path, ft, dw2, dh2, dw1, dh1, is_wide = entries[i]

            if is_wide:
                # Full-width single image row
                row_h = dh1 + file_label_height() + 6
                if y - row_h < MARGIN_Y:
                    y = new_page()
                # label
                y = draw_file_label(y, FILE_LABELS.get(ft, ft))
                # image
                img_y = y - dh1
                c.drawImage(path, MARGIN_X, img_y, width=dw1, height=dh1)
                y = img_y - 12
                i += 1

            elif i + 1 < len(entries):
                # Two-column row
                path2, ft2, dw2b, dh2b, dw1b, dh1b, is_wide2 = entries[i + 1]
                if is_wide2:
                    # Second item is wide — treat this item alone as full-width
                    row_h = dh1 + file_label_height() + 6
                    if y - row_h < MARGIN_Y:
                        y = new_page()
                    y = draw_file_label(y, FILE_LABELS.get(ft, ft))
                    img_y = y - dh1
                    c.drawImage(path, MARGIN_X, img_y, width=dw1, height=dh1)
                    y = img_y - 12
                    i += 1
                    continue

                row_h = max(dh2, dh2b) + file_label_height() + 6
                if y - row_h < MARGIN_Y:
                    y = new_page()

                # Labels
                x2 = MARGIN_X + COL_W + IMG_GAP
                draw_file_label(y, FILE_LABELS.get(ft, ft), MARGIN_X)
                draw_file_label(y, FILE_LABELS.get(ft2, ft2), x2)
                y -= (file_label_height())

                # Images — bottom-align them in the row
                row_img_h = max(dh2, dh2b)
                # left image
                img_y1 = y - dh2
                c.drawImage(path, MARGIN_X, img_y1, width=dw2, height=dh2)
                # right image
                img_y2 = y - dh2b
                c.drawImage(path2, x2, img_y2, width=dw2b, height=dh2b)
                y = y - row_img_h - 14
                i += 2

            else:
                # Last item alone — full width
                row_h = dh1 + file_label_height() + 6
                if y - row_h < MARGIN_Y:
                    y = new_page()
                y = draw_file_label(y, FILE_LABELS.get(ft, ft))
                img_y = y - dh1
                c.drawImage(path, MARGIN_X, img_y, width=dw1, height=dh1)
                y = img_y - 12
                i += 1

        # spacing after module
        y -= 10

    c.showPage()
    c.save()
    buf.seek(0)
    return buf.read()


# ── Merge ────────────────────────────────────────────────────────────────────

def merge_pdfs():
    print("Building code pages PDF...")
    code_pdf_bytes = build_code_pdf()

    print("Merging with original PDF...")
    orig_reader = pypdf.PdfReader(ORIG_PDF)
    code_reader = pypdf.PdfReader(io.BytesIO(code_pdf_bytes))
    writer = pypdf.PdfWriter()

    total_orig = len(orig_reader.pages)
    total_code = len(code_reader.pages)
    print(f"  Original pages: {total_orig}")
    print(f"  Code pages: {total_code}")

    # Pages before insertion point (0 .. INSERT_AFTER inclusive)
    for i in range(INSERT_AFTER + 1):
        writer.add_page(orig_reader.pages[i])

    # Insert code pages
    for i in range(total_code):
        writer.add_page(code_reader.pages[i])

    # Remaining original pages
    for i in range(INSERT_AFTER + 1, total_orig):
        writer.add_page(orig_reader.pages[i])

    with open(OUTPUT_PDF, "wb") as f:
        writer.write(f)

    print(f"\nDone! Saved to: {OUTPUT_PDF}")
    print(f"Total pages: {total_orig + total_code}")


if __name__ == "__main__":
    merge_pdfs()
