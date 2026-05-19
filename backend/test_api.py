import requests
import base64
import os

def test_endpoint():
    url = "http://127.0.0.1:5000/api/ai/analyze-food-image"
    
    # 1. Test with a valid food image (test_pizza.png)
    food_image_path = "test_pizza.png"
    if os.path.exists(food_image_path):
        with open(food_image_path, "rb") as f:
            food_data = f.read()
        food_b64 = "data:image/png;base64," + base64.b64encode(food_data).decode('utf-8')
        
        print("\n--- Sending valid food image (test_pizza.png) ---")
        payload = {
            "image": food_b64,
            "fileName": "test_pizza.png",
            "foodName": "Fresh Pizza"
        }
        res = requests.post(url, json=payload)
        print("Status Code:", res.status_code)
        try:
            print("Response:", res.json())
        except Exception:
            print("Response Text:", res.text)
    else:
        print(f"Skipping valid food image test: {food_image_path} does not exist.")

    # 2. Test with a paper/ruled line image (test_pen_notebook.png)
    non_food_image_path = "test_pen_notebook.png"
    if os.path.exists(non_food_image_path):
        with open(non_food_image_path, "rb") as f:
            non_food_data = f.read()
        non_food_b64 = "data:image/png;base64," + base64.b64encode(non_food_data).decode('utf-8')
        
        print("\n--- Sending non-food notebook/pen image (test_pen_notebook.png) ---")
        payload = {
            "image": non_food_b64,
            "fileName": "test_pen_notebook.png",
            "foodName": "Fresh Salad" # Try naming it food to test visual override
        }
        res = requests.post(url, json=payload)
        print("Status Code:", res.status_code)
        try:
            print("Response:", res.json())
        except Exception:
            print("Response Text:", res.text)
    else:
        print(f"Skipping non-food image test: {non_food_image_path} does not exist.")

if __name__ == '__main__':
    test_endpoint()
