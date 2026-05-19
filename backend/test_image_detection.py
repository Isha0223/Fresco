import os
import io
import re
import numpy as np
import cv2
from PIL import Image, ImageOps

NON_FOOD_FILENAME_PATTERN = re.compile(r"\b(receipt|invoice|document|paper|form|ticket|note|contract|letter|statement|page|text|id|passport|scan|memo|car|bike|shoe|laptop|phone|keyboard|mouse|monitor|desk|chair|person|selfie|dress|shirt|pant|bag|dog|cat|tree|flower|house|building|street|toy|book|pen|pencil|glass|cup|fork|spoon|knife|bed|pillow|lamp|bulb|battery|tool|hammer|paint|wood|metal|stone|rock|plastic|cardboard)\b", re.I)

def _is_likely_food_image(image_content, filename_hint=""):
    filename_hint = (filename_hint or "").lower()
    
    NON_FOOD_PATTERNS = [
        "pen", "pencil", "paper", "doc", "pdf", "text", "receipt", "invoice", "note",
        "book", "read", "write", "office", "desk", "keyboard", "mouse", "monitor",
        "screen", "page", "letter", "form", "statement", "contract", "license",
        "passport", "card", "id", "scan", "logo", "icon", "spinner", "loader",
        "chart", "graph", "table", "diagram", "screenshot", "blank", "test",
        "pencil", "marker", "highlighter", "stationary", "eraser", "ruler",
        "file", "folder", "clip", "stapler"
    ]
    
    pattern_str = r"\b(" + "|".join(NON_FOOD_PATTERNS) + r")\b"
    non_food_regex = re.compile(pattern_str, re.I)
    if non_food_regex.search(filename_hint):
        return False, "The uploaded image filename suggests a non-food item, document, or stationery (like pen or paper)."

    try:
        image = Image.open(io.BytesIO(image_content))
        image = ImageOps.exif_transpose(image).convert("RGB")
    except Exception:
        return False, "The uploaded file is not a valid image."

    img_np = np.array(image)
    h, w, c = img_np.shape
    total_pixels = h * w
    
    img_cv = cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR)
    hsv = cv2.cvtColor(img_cv, cv2.COLOR_BGR2HSV)
    h_channel, s_channel, v_channel = hsv[:,:,0], hsv[:,:,1], hsv[:,:,2]
    
    mean_sat = np.mean(s_channel)
    mean_val = np.mean(v_channel)
    
    print(f"[{filename_hint}] mean_sat: {mean_sat:.2f}, mean_val: {mean_val:.2f}")

    if mean_sat < 22:
        return False, f"low_sat (mean_sat: {mean_sat:.2f})"

    gray = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)
    white_paper_pixels = np.sum((gray > 195) & (s_channel < 35))
    white_paper_ratio = white_paper_pixels / total_pixels
    print(f"[{filename_hint}] white_paper_ratio: {white_paper_ratio:.2f}")

    if white_paper_ratio > 0.45:
        return False, f"white_paper (ratio: {white_paper_ratio:.2f})"

    edges = cv2.Canny(gray, 40, 120)
    
    lines = cv2.HoughLinesP(edges, 1, np.pi/180, threshold=80, minLineLength=int(min(h, w) * 0.25), maxLineGap=15)
    horiz_vert_count = 0
    if lines is not None:
        for line in lines:
            x1, y1, x2, y2 = line[0]
            dx = abs(x2 - x1)
            dy = abs(y2 - y1)
            if dx > 0 or dy > 0:
                angle = np.arctan2(dy, dx) * 180 / np.pi
                if angle < 8 or angle > 82:
                    horiz_vert_count += 1
    print(f"[{filename_hint}] horiz_vert_count: {horiz_vert_count}")
    if horiz_vert_count > 4 and mean_sat < 65:
        return False, f"ruled_lines (count: {horiz_vert_count}, sat: {mean_sat:.1f})"

    _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    small_text_like_contours = 0
    elongated_stationary_contours = 0
    
    for cnt in contours:
        area = cv2.contourArea(cnt)
        if area > 0:
            x, y, cw, ch = cv2.boundingRect(cnt)
            cnt_ar = max(cw, ch) / max(1, min(cw, ch))
            
            if 5 < area < 500 and cw < 50 and ch < 50:
                small_text_like_contours += 1
            elif area > 150 and cnt_ar > 4.5:
                elongated_stationary_contours += 1

    print(f"[{filename_hint}] small_text_like_contours: {small_text_like_contours}, elongated_stationary_contours: {elongated_stationary_contours}")

    if small_text_like_contours > 35 and white_paper_ratio > 0.20:
        return False, f"text_density (count: {small_text_like_contours}, white_ratio: {white_paper_ratio:.2f})"

    if elongated_stationary_contours >= 1 and (white_paper_ratio > 0.15 or mean_sat < 65):
        return False, f"pen_stationary (count: {elongated_stationary_contours})"

    img_thumb = image.resize((100, 100))
    thumb_pixels = list(img_thumb.getdata())
    thumb_total = len(thumb_pixels)
    
    unique_colors = len(set(thumb_pixels))
    
    from collections import Counter
    color_counts = Counter(thumb_pixels)
    most_common_color, most_common_count = color_counts.most_common(1)[0]
    most_common_ratio = most_common_count / thumb_total

    if most_common_ratio > 0.35:
        return False, "This image looks like a digital icon, loading spinner, or logo. Please upload a real photograph of food."

    if unique_colors < 350:
        return False, "This image lacks the color variation and texture complexity of a real food photograph."

    return True, "food"

if __name__ == '__main__':
    for f in ['test_pizza.png', 'test_pen_notebook.png']:
        with open(f, 'rb') as fh:
            content = fh.read()
        res, msg = _is_likely_food_image(content, f)
        print(f"RESULT {f}: likely food? {res} (reason: {msg})\n")
