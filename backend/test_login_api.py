import urllib.request
import json
import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()

from users.models import User

# Ensure test user exists
user, created = User.objects.get_or_create(username='teststudent', defaults={'email': 'test@test.com', 'role': 'student'})
user.set_password('testpass123')
user.save()
print("Created/updated teststudent user")

data = json.dumps({"username": "teststudent", "password": "testpass123"}).encode("utf-8")
req = urllib.request.Request("http://127.0.0.1:8000/api/login/", data=data, headers={"Content-Type": "application/json"})

try:
    with urllib.request.urlopen(req) as f:
        print("Status Code:", f.status)
        print("Response Body:", f.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print("HTTPError Status Code:", e.code)
    print("Error Body:", e.read().decode('utf-8'))
except Exception as e:
    print("Other Exception:", str(e))
