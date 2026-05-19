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


OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY') or os.environ.get('OPENAI_KEY') or 'local'
OPENAI_MODEL = os.environ.get('OPENAI_MODEL') or 'gpt-4o-mini'
OPENAI_BASE_URL = os.environ.get('OPENAI_BASE_URL') or 'http://localhost:1234/v1/chat/completions'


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


def _image_mime_type(file_ext):
    mapping = {
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png',
        'webp': 'image/webp',
        'gif': 'image/gif',
        'bmp': 'image/bmp',
        'tif': 'image/tiff',
        'tiff': 'image/tiff',
        'avif': 'image/avif',
        'ico': 'image/vnd.microsoft.icon',
        'heic': 'image/heic',
        'heif': 'image/heif',
    }
    return mapping.get(file_ext.lower(), 'image/jpeg')


def _parse_openai_response_text(text):
    if not text:
        return None
    text = text.strip()
    try:
        return json.loads(text)
    except Exception:
        match = re.search(r'(\{.*\})', text, re.DOTALL)
        if match:
            try:
                return json.loads(match.group(1))
            except Exception:
                pass
    return None


def _analyze_with_openai_vision(image_content, file_ext, filename_hint=""):
    if not OPENAI_API_KEY:
        return None

    try:
        mime_type = _image_mime_type(file_ext)
        image_b64 = base64.b64encode(image_content).decode('ascii')
        data_url = f"data:{mime_type};base64,{image_b64}"
        prompt = (
            "Analyze this image and return only a JSON object with the following keys: "
            "isFood, aiStatus, badPercentage, freshnessScore, description. isFood should be a boolean indicating if the image is actually food or drink. "
            "aiStatus should be either 'Good' or 'Bad'. "
            "badPercentage should be an integer between 0 and 100. freshnessScore should be a percentage string like '85%'. "
            "Describe whether the image appears to be a fresh meal, spoiled food, or a non-food item."
        )

        payload = {
            'model': OPENAI_MODEL,
            'input': [
                {
                    'role': 'user',
                    'content': [
                        {'type': 'input_text', 'text': prompt},
                        {'type': 'input_image', 'image_url': data_url}
                    ]
                }
            ]
        }

        request_data = json.dumps(payload).encode('utf-8')
        request = urllib.request.Request(
            OPENAI_BASE_URL,
            data=request_data,
            headers={
                'Authorization': f'Bearer {OPENAI_API_KEY}',
                'Content-Type': 'application/json'
            }
        )

        with urllib.request.urlopen(request, timeout=30) as response:
            raw = response.read().decode('utf-8')
            result = json.loads(raw)

        output_texts = []
        for item in result.get('output', []):
            if isinstance(item, dict):
                content = item.get('content', [])
                if isinstance(content, list):
                    for piece in content:
                        if isinstance(piece, dict) and piece.get('type') == 'output_text':
                            output_texts.append(piece.get('text', ''))
                        elif isinstance(piece, dict) and piece.get('text'):
                            output_texts.append(piece['text'])
            elif isinstance(item, str):
                output_texts.append(item)

        output_text = '\n'.join(output_texts).strip() or result.get('output_text', '')
        parsed = _parse_openai_response_text(output_text)
        if parsed:
            return parsed

        # If the model returned a structured output field, attempt to parse it too
        if isinstance(result.get('output', []), list):
            for item in result['output']:
                if isinstance(item, dict) and item.get('type') == 'output_text':
                    parsed = _parse_openai_response_text(item.get('text', ''))
                    if parsed:
                        return parsed

    except Exception as exc:
        print(f"[WARNING] OpenAI Vision analysis failed: {exc}")

    return None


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


SUPPORTED_FOOD_IMAGE_EXTENSIONS = {
    "jpg", "jpeg", "jfif", "jifi", "pjpeg", "pjp", "png", "webp",
    "gif", "bmp", "dib", "tif", "tiff", "avif", "ico", "heic", "heif"
}

NON_FOOD_FILENAME_PATTERN = re.compile(r"\b(receipt|invoice|document|paper|form|ticket|note|contract|letter|statement|page|text|id|passport|scan|memo|car|bike|shoe|laptop|phone|keyboard|mouse|monitor|desk|chair|person|selfie|dress|shirt|pant|bag|dog|cat|tree|flower|house|building|street|toy|book|pen|pencil|glass|cup|fork|spoon|knife|bed|pillow|lamp|bulb|battery|tool|hammer|paint|wood|metal|stone|rock|plastic|cardboard)\b", re.I)
FOOD_FILENAME_HINT_PATTERN = re.compile(r"\b(food|meal|fruit|vegetable|salad|pizza|burger|rice|curry|paneer|dal|roti|chapati|bread|pasta|cake|soup|sandwich|dish|steak|chicken|fish|noodle|biryani|taco|cheese|apple|banana|mango|sweet|dessert)\b", re.I)


def _is_likely_food_image(image_content, filename_hint=""):
    filename_hint = (filename_hint or "").lower()

    try:
        image = Image.open(io.BytesIO(image_content))
        image = ImageOps.exif_transpose(image).convert("RGB")
    except Exception:
        return False, "The uploaded file is not a valid image."

    # STRICT AI CLASSIFICATION USING TENSORFLOW MOBILENETV2
    try:
        from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, preprocess_input, decode_predictions
        from tensorflow.keras.preprocessing import image as keras_image
        import numpy as np

        global mobilenet_model
        if 'mobilenet_model' not in globals():
            mobilenet_model = MobileNetV2(weights='imagenet')

        img_resized = image.resize((224, 224))
        x = keras_image.img_to_array(img_resized)
        x = np.expand_dims(x, axis=0)
        x = preprocess_input(x)

        preds = mobilenet_model.predict(x)
        results = decode_predictions(preds, top=5)[0]

        food_keywords = [
            'food', 'fruit', 'vegetable', 'dish', 'meal', 'meat', 'bread', 'pizza', 
            'burger', 'soup', 'salad', 'cake', 'dessert', 'apple', 'banana', 'orange', 
            'strawberry', 'noodle', 'pasta', 'bakery', 'restaurant', 'plate', 'bowl', 
            'cup', 'hotdog', 'sandwich', 'broccoli', 'carrot', 'hot_dog', 'ice_cream',
            'guacamole', 'burrito', 'potpie', 'consomme', 'espresso', 'bagel', 'pretzel',
            'cheeseburger', 'hotdog', 'mashed_potato', 'head_cabbage', 'artichoke', 'bell_pepper',
            'mushroom', 'Granny_Smith', 'strawberry', 'lemon', 'fig', 'pineapple', 'banana',
            'jackfruit', 'custard_apple', 'pomegranate', 'meat_loaf', 'dough', 'French_loaf',
            'bagel', 'pretzel', 'pizza', 'hotdog', 'hamburger', 'cheeseburger', 'potpie',
            'plate', 'bowl', 'cup', 'dining_table', 'restaurant', 'tray', 'menu', 'grocery_store'
        ]

        is_food_ai = False
        is_hard_deny = False
        
        hard_deny_keywords = [
            'person', 'face', 'human', 'man', 'woman', 'child', 'boy', 'girl',
            'paper', 'envelope', 'document', 'laptop', 'monitor', 'keyboard', 'mouse',
            'desk', 'chair', 'car', 'truck', 'bike', 'motorcycle', 'dog', 'cat', 'bird',
            'animal', 'building', 'house', 'street', 'tree', 'flower', 'sky', 'water',
            'notebook', 'pen', 'pencil', 'eraser', 'ruler', 'scissors', 'stapler', 'book',
            'receipt', 'invoice', 'card', 'id', 'passport', 'phone', 'cellphone', 'tablet',
            'screen', 'display', 'television', 'tv', 'watch', 'clock', 'glasses', 'shoe',
            'shirt', 'pants', 'dress', 'hat', 'bag', 'backpack', 'purse', 'wallet'
        ]

        for _, label, prob in results:
            lower_label = label.lower()
            if any(kw in lower_label for kw in food_keywords) and prob > 0.03:
                is_food_ai = True
                break
            if any(kw in lower_label for kw in hard_deny_keywords) and prob > 0.15:
                is_hard_deny = True

        if is_hard_deny and not is_food_ai:
            return False, "invalid image"

        if not is_food_ai:
            return False, "invalid image"

    except Exception as e:
        print(f"[WARNING] Local AI classification failed: {e}")


    return True, None


# Existing chatbot endpoint
@ai_bp.route('/chat', methods=['POST'])
def chatbot_response():
    user_message = request.json.get('message')
    # Logic: Integrate with OpenAI/Gemini or a local NLP model
    bot_reply = f"You said: {user_message}. How can I help with your order?"
    return jsonify({"reply": bot_reply})


@ai_bp.route('/analyze-food-image', methods=['GET'])
def analyze_food_image_info():
    return jsonify({
        "status": "ok",
        "description": "Food image analysis endpoint. Send a POST request with image data to receive freshness and quality analysis.",
        "supported_formats": sorted(list(SUPPORTED_FOOD_IMAGE_EXTENSIONS)),
        "instructions": "POST JSON { image: '<data_url>', fileName: '<filename>', foodName: '<optional food name>' }",
    })


@ai_bp.route('/validate-food', methods=['POST'])
def validate_food_image():
    if request.is_json:
        data = request.get_json()
        image_base64 = data.get('image')
        filename_hint = data.get('fileName', '')
        
        if image_base64 and ',' in image_base64:
            try:
                image_content, _ = _decode_data_url(image_base64)
                food_ok, food_reason = _is_likely_food_image(image_content, filename_hint)
                if not food_ok:
                    return jsonify({'error': food_reason}), 422
                return jsonify({'status': 'ok'})
            except Exception as e:
                return jsonify({'error': 'invalid image'}), 422
    return jsonify({'error': 'Invalid request format.'}), 400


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
            filename_hint = image_file.filename or ''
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
            if file_ext not in SUPPORTED_FOOD_IMAGE_EXTENSIONS:
                return jsonify({'error': f'Unsupported image format: {file_ext}'}), 400
            image_content = image_data # Use for hashing
            filename = f"scan_{uuid.uuid4().hex[:8]}.{file_ext}"
            image_path = os.path.join(SCANS_DIR, filename)
            with open(image_path, "wb") as f:
                f.write(image_data)
            filename_hint = filename_hint or filename
        except Exception as e:
            print(f"[WARNING] Could not save base64 image: {e}")
            return jsonify({'error': 'Could not decode the uploaded image.'}), 400
    elif 'image_content' not in locals():
        return jsonify({'error': 'No valid image content provided.'}), 400

    # Validate that the image appears to be food
    food_ok, food_reason = _is_likely_food_image(image_content, filename_hint)
    if not food_ok:
        return jsonify({'error': food_reason}), 422

    # If OpenAI Vision is configured, use it to augment the analysis.
    openai_result = None
    if OPENAI_API_KEY:
        openai_result = _analyze_with_openai_vision(image_content, file_ext, f"{food_name} {filename_hint}")
        if openai_result and isinstance(openai_result, dict):
            is_food = openai_result.get('isFood')
            if is_food is False or str(is_food).strip().lower() == 'false':
                return jsonify({'error': 'invalid image'}), 422
            
            description = openai_result.get('description', '').lower()
            if 'non-food' in description or 'not a food' in description or 'not food' in description:
                return jsonify({'error': 'invalid image'}), 422

    # ------------------ VISUAL STATUS DETECTION ------------------
    # Create a hash of the image content to ensure SAME image = SAME saved signature.
    img_hash = hashlib.md5(image_content).hexdigest()
    visual = _score_food_image(image_content)

    if openai_result and isinstance(openai_result, dict):
        ai_status = openai_result.get('aiStatus') or openai_result.get('status') or openai_result.get('ai_status')
        bad_percent = int(openai_result.get('badPercentage') or openai_result.get('bad_percent') or 0)
        freshness_score = str(openai_result.get('freshnessScore') or openai_result.get('freshness_score') or '')
        description = openai_result.get('description') or openai_result.get('reason') or ''

        if ai_status:
            is_bad = str(ai_status).strip().lower() in ['bad', 'spoiled', 'rotten', 'not good']
            if 'good' in str(ai_status).strip().lower() and not is_bad:
                is_bad = False
            if 'fresh' in str(ai_status).strip().lower():
                is_bad = False

            if bad_percent < 0:
                bad_percent = 0
            if bad_percent > 100:
                bad_percent = 100

            if not freshness_score:
                freshness_score = f"{max(2, min(99, 100 - bad_percent))}%"

            if not description:
                description = f"OpenAI Vision suggests the item is {'bad' if is_bad else 'good'} with {freshness_score} freshness."

            ai_status = 'Bad' if is_bad else 'Good'
        else:
            ai_status = None
    else:
        ai_status = None
        bad_percent = None
        freshness_score = None
        description = None

    if ai_status is None:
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
    else:
        if not freshness_score:
            freshness_score = f"{max(2, min(99, 100 - bad_percent))}%"
        if not description:
            description = f"AI Analysis: The {food_name} appears {'bad' if ai_status.lower() == 'bad' else 'good'}."

    # ------------------ SAVE TO MONGODB ------------------
    if ai_scans_collection is not None:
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
    else:
        print("[INFO] MongoDB offline. Skipping MongoDB AI scan logging.")

    return jsonify({
        'aiStatus': ai_status,
        'badPercentage': bad_percent,
        'freshnessScore': freshness_score,
        'description': description,
        'analyzedAt': datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    })
