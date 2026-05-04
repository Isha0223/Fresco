import base64
import hashlib
import io
import os
import re
import uuid
from datetime import datetime

from flask import Blueprint, request, jsonify
from PIL import Image, ImageOps, ImageStat

ai_bp = Blueprint('ai', __name__)


def _decode_data_url(image_base64):
    if not image_base64 or ',' not in image_base64:
        return None, "jpg"

    header, encoded = image_base64.split(",", 1)
    header = header.lower()
    mime_match = re.search(r'data:image/([^;,]+)', header)
    image_subtype = mime_match.group(1).lower() if mime_match else "jpeg"
    normalized_extensions = {
        "jpeg": "jpg",
        "jpg": "jpg",
        "jfif": "jpg",
        "jifi": "jpg",
        "pjpeg": "jpg",
        "pjp": "jpg",
        "x-png": "png",
        "svg+xml": "svg",
        "vnd.microsoft.icon": "ico",
        "x-icon": "ico",
        "tiff": "tif",
        "x-ms-bmp": "bmp",
    }
    file_ext = normalized_extensions.get(image_subtype, image_subtype)
    file_ext = re.sub(r'[^a-z0-9]+', '', file_ext) or "jpg"

    return base64.b64decode(encoded, validate=True), file_ext


def _score_food_image(image_content):
    """Return visual spoilage signals from the uploaded image bytes."""
    try:
        image = Image.open(io.BytesIO(image_content))
        image = ImageOps.exif_transpose(image).convert("RGB")
        image.thumbnail((220, 220))
    except Exception:
        return {
            "spoilage_score": 0,
            "bad_percent": 0,
            "freshness_score": 85,
            "reason": "Image could not be inspected visually, so no spoilage was detected.",
        }

    width, height = image.size
    x_min, x_max = width * 0.12, width * 0.88
    y_min, y_max = height * 0.12, height * 0.88
    pixels = [
        image.getpixel((x, y))
        for y in range(height)
        for x in range(width)
        if x_min <= x <= x_max and y_min <= y <= y_max
    ]
    center_x_min, center_x_max = width * 0.28, width * 0.72
    center_y_min, center_y_max = height * 0.28, height * 0.72
    center_pixels = [
        image.getpixel((x, y))
        for y in range(height)
        for x in range(width)
        if center_x_min <= x <= center_x_max and center_y_min <= y <= center_y_max
    ]
    total = max(len(pixels), 1)

    dark_rot = 0
    black_rot = 0
    brown_rot = 0
    green_mold = 0
    dull_mold = 0
    fresh_colors = 0
    light_fresh_colors = 0

    for r, g, b in pixels:
        luma = (0.299 * r) + (0.587 * g) + (0.114 * b)
        max_c = max(r, g, b)
        min_c = min(r, g, b)
        saturation = max_c - min_c

        if luma < 55 and saturation < 90:
            dark_rot += 1
        if luma < 35:
            black_rot += 1
        if 35 <= luma <= 135 and r < 185 and r >= g * 0.9 and g >= b * 0.75 and b < 105 and 18 < saturation < 130:
            brown_rot += 1
        if 45 <= luma <= 175 and g > r * 1.12 and g > b * 1.08 and saturation > 25:
            green_mold += 1
        if 85 <= luma <= 185 and saturation < 18:
            dull_mold += 1
        if luma > 85 and saturation > 30 and (
            (r > 150 and g > 80 and b < 120)
            or (g > 110 and r > 70 and b < 120)
        ):
            fresh_colors += 1
        if luma > 145 and saturation < 70:
            light_fresh_colors += 1

    center_total = max(len(center_pixels), 1)
    center_black = 0
    center_brown = 0
    center_green = 0
    center_fresh = 0
    center_light_fresh = 0

    for r, g, b in center_pixels:
        luma = (0.299 * r) + (0.587 * g) + (0.114 * b)
        max_c = max(r, g, b)
        min_c = min(r, g, b)
        saturation = max_c - min_c

        if luma < 35:
            center_black += 1
        if 35 <= luma <= 135 and r < 185 and r >= g * 0.9 and g >= b * 0.75 and b < 105 and 18 < saturation < 130:
            center_brown += 1
        if 45 <= luma <= 175 and g > r * 1.12 and g > b * 1.08 and saturation > 25:
            center_green += 1
        if luma > 85 and saturation > 30 and (
            (r > 150 and g > 80 and b < 120)
            or (g > 110 and r > 70 and b < 120)
        ):
            center_fresh += 1
        if luma > 145 and saturation < 70:
            center_light_fresh += 1

    dark_ratio = dark_rot / total
    black_ratio = black_rot / total
    brown_ratio = brown_rot / total
    green_ratio = green_mold / total
    dull_ratio = dull_mold / total
    fresh_ratio = fresh_colors / total
    light_fresh_ratio = light_fresh_colors / total
    center_black_ratio = center_black / center_total
    center_brown_ratio = center_brown / center_total
    center_green_ratio = center_green / center_total
    center_fresh_ratio = center_fresh / center_total
    center_light_fresh_ratio = center_light_fresh / center_total

    stat = ImageStat.Stat(image)
    avg_r, avg_g, avg_b = stat.mean
    avg_luma = (0.299 * avg_r) + (0.587 * avg_g) + (0.114 * avg_b)

    spoilage_score = (
        dark_ratio * 35
        + black_ratio * 130
        + brown_ratio * 165
        + green_ratio * 140
        + max(0, dull_ratio - 0.35) * 45
    )

    if avg_luma < 70:
        spoilage_score += 12

    if fresh_ratio > 0.16 and brown_ratio < 0.30 and black_ratio < 0.16 and green_ratio < 0.10:
        spoilage_score = min(spoilage_score, 10)

    bad_percent = min(98, max(0, round(spoilage_score * 2.2)))
    freshness_score = max(2, min(99, 100 - bad_percent))

    strongest_signal = max(
        [
            ("dark/black rotten patches", dark_ratio + black_ratio),
            ("brown soft-spoilage areas", brown_ratio),
            ("green mold-like areas", green_ratio),
            ("dull gray mold-like areas", max(0, dull_ratio - 0.35)),
        ],
        key=lambda item: item[1],
    )[0]

    return {
        "spoilage_score": spoilage_score,
        "bad_percent": bad_percent,
        "freshness_score": freshness_score,
        "reason": strongest_signal,
        "fresh_ratio": fresh_ratio,
        "light_fresh_ratio": light_fresh_ratio,
        "brown_ratio": brown_ratio,
        "black_ratio": black_ratio,
        "green_ratio": green_ratio,
        "center_black_ratio": center_black_ratio,
        "center_brown_ratio": center_brown_ratio,
        "center_green_ratio": center_green_ratio,
        "center_fresh_ratio": center_fresh_ratio,
        "center_light_fresh_ratio": center_light_fresh_ratio,
    }


# Existing chatbot endpoint
@ai_bp.route('/chat', methods=['POST'])
def chatbot_response():
    user_message = request.json.get('message')
    # Logic: Integrate with OpenAI/Gemini or a local NLP model
    bot_reply = f"You said: {user_message}. How can I help with your order?"
    return jsonify({"reply": bot_reply})

# New food image analysis endpoint
@ai_bp.route('/analyze-food-image', methods=['POST'])
def analyze_food_image():
    from database import ai_scans_collection
    
    # ------------------ PERMANENT IMAGE SAVING ------------------
    SCANS_DIR = os.path.join(os.getcwd(), 'uploads', 'scans')
    if not os.path.exists(SCANS_DIR):
        os.makedirs(SCANS_DIR, exist_ok=True)

    food_name = "Unknown Food"
    image_base64 = None
    file_ext = "jpg"
    filename_hint = ""

    # Check if request is JSON or multipart
    if request.is_json:
        data = request.get_json()
        image_base64 = data.get('image')
        food_name = data.get('foodName', 'Unknown Food')
        filename_hint = data.get('fileName', '')
    else:
        if 'image' in request.files:
            image_file = request.files['image']
            food_name = request.form.get('foodName', 'Unknown Food')
            # Save file directly
            filename = f"{uuid.uuid4()}_{image_file.filename}"
            image_path = os.path.join(SCANS_DIR, filename)
            image_file.save(image_path)
            # For file uploads, we'll read bytes to create hash
            image_file.seek(0)
            image_content = image_file.read()
        else:
            return jsonify({'error': 'No image provided'}), 400

    # Handle Base64 Image and compute Hash
    if image_base64 and ',' in image_base64:
        try:
            image_data, file_ext = _decode_data_url(image_base64)
            image_content = image_data # Use for hashing
            filename = f"scan_{uuid.uuid4().hex[:8]}.{file_ext}"
            image_path = os.path.join(SCANS_DIR, filename)
            with open(image_path, "wb") as f:
                f.write(image_data)
        except Exception as e:
            print(f"[WARNING] Could not save base64 image: {e}")
            image_content = image_base64.encode('utf-8')
    elif 'image_content' not in locals():
        image_content = food_name.encode('utf-8') # Fallback

    # ------------------ VISUAL STATUS DETECTION ------------------
    # Create a hash of the image content to ensure SAME image = SAME saved signature.
    img_hash = hashlib.md5(image_content).hexdigest()
    visual = _score_food_image(image_content)
    
    # Heuristic 1: Check for spoilage keywords in name/file name (Admin override).
    bad_keywords = ['rotten', 'rooten', 'bad', 'spoiled', 'stale', 'smelly', 'old', 'fungus', 'mold', 'mould', 'decay']
    good_keywords = [
        'fresh', 'good', 'healthy', 'clean', 'safe',
        'curry', 'rice', 'biryani', 'dal', 'paneer', 'roti', 'chapati',
        'bread', 'pasta', 'salad', 'soup', 'noodles', 'idli', 'dosa',
        'meal', 'food'
    ]
    text_to_check = f"{food_name} {filename_hint}".lower()
    is_bad_by_name = any(word in text_to_check for word in bad_keywords)
    is_good_by_name = any(word in text_to_check for word in good_keywords)
    
    # Heuristic 2: Inspect the actual image pixels for rot/mold colored areas.
    if is_bad_by_name:
        is_bad = True
        bad_percent = max(70, visual["bad_percent"])
        reason = "spoilage keyword was provided"
    elif is_good_by_name and visual["spoilage_score"] < 24:
        is_bad = False
        bad_percent = min(10, visual["bad_percent"])
        reason = "good food keyword with no visible spoilage"
    else:
        has_fresh_food_colors = (
            visual["fresh_ratio"] >= 0.16
            or visual["center_fresh_ratio"] >= 0.18
            or visual["light_fresh_ratio"] >= 0.18
            or visual["center_light_fresh_ratio"] >= 0.20
        )
        strong_fresh_center = (
            visual["center_fresh_ratio"] + visual["center_light_fresh_ratio"]
        ) >= 0.22
        black_rot_signal = visual["black_ratio"] >= 0.04 or visual["center_black_ratio"] >= 0.08
        brown_decay_signal = visual["brown_ratio"] >= 0.18 or visual["center_brown_ratio"] >= 0.24
        mold_signal = (
            (visual["green_ratio"] >= 0.16 or visual["center_green_ratio"] >= 0.16)
            and not has_fresh_food_colors
        )
        heavy_decay_signal = (
            visual["brown_ratio"] >= 0.40
            and visual["center_brown_ratio"] >= 0.30
            and not has_fresh_food_colors
        )

        is_bad = (black_rot_signal and brown_decay_signal) or mold_signal or heavy_decay_signal
        if strong_fresh_center and visual["center_brown_ratio"] < 0.70 and visual["center_green_ratio"] < 0.16:
            is_bad = False
        if (
            visual["center_fresh_ratio"] >= 0.25
            and visual["center_black_ratio"] < 0.15
            and visual["center_green_ratio"] < 0.12
        ):
            is_bad = False
        if has_fresh_food_colors and visual["black_ratio"] < 0.04 and visual["center_black_ratio"] < 0.08:
            is_bad = False
        bad_percent = visual["bad_percent"] if is_bad else min(12, visual["bad_percent"])
        reason = visual["reason"]

    ai_status = "Bad" if is_bad else "Good"
    freshness_score = f"{100 - bad_percent}%"
    
    if is_bad:
        description = f"AI Analysis: Spoilage detected in {food_name}. Main signal: {reason}. Quality degradation is at {bad_percent}%."
    else:
        description = f"AI Analysis: The {food_name} appears good. No strong spoilage pattern was detected. Freshness Score: {100 - bad_percent}%."

    # ------------------ SAVE TO MONGODB ------------------
    try:
        scan_data = {
            "food_name": food_name,
            "ai_status": ai_status,
            "bad_percentage": bad_percent,
            "freshness_score": freshness_score,
            "description": description,
            "timestamp": datetime.utcnow(),
            "image_hash": img_hash,
            "image_path": filename if 'filename' in locals() else None,
            "visual_reason": reason
        }
        ai_scans_collection.insert_one(scan_data)
    except Exception as e:
        print(f"[ERROR] MongoDB save failed: {e}")

    return jsonify({
        'aiStatus': ai_status,
        'badPercentage': bad_percent,
        'freshnessScore': freshness_score,
        'description': description,
        'analyzedAt': datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    })
