import requests
import base64
import json

# 1. Load receipt image
image_path = "C:\\Users\\SillyBilly\\Downloads\\Final\\testImg\\close_approx.jpg"
with open(image_path, "rb") as f:
    image_bytes = f.read()

# 2. Convert to base64
image_base64 = base64.b64encode(image_bytes).decode("utf-8")

# 3. Send POST request to your backend
url = "http://localhost:8000/scan-receipt"   # <-- your endpoint
payload = {"image": image_base64}

response = requests.post(url, json=payload)

print("\n===== RESPONSE STATUS =====")
print(response.status_code)

print("\n===== RAW BACKEND RESPONSE =====")
print(response.text)

# If JSON, pretty print
try:
    print("\n===== PARSED JSON =====")
    print(json.dumps(response.json(), indent=4, ensure_ascii=False))
except:
    pass