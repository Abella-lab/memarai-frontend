import json
import requests

BASE = "http://127.0.0.1:8001/api/v1"

def p(label, r):
    print(f"\n{'='*50}")
    print(f"  {label}  [{r.status_code}]")
    print('='*50)
    try:
        print(json.dumps(r.json(), indent=2))
    except Exception:
        print(r.text)
    return r

# 1. Register
r = p("REGISTER", requests.post(f"{BASE}/auth/register", json={"name":"Abel","email":"abel@test.com","password":"test1234"}))
if r.status_code == 409:
    r = p("LOGIN", requests.post(f"{BASE}/auth/login", json={"email":"abel@test.com","password":"test1234"}))

data = r.json()
token = data["token"]
headers = {"Authorization": f"Bearer {token}"}
print(f"\n>>> TOKEN: {token[:40]}...")

# 2. Get me
p("GET /auth/me", requests.get(f"{BASE}/auth/me", headers=headers))

# 3. Create workspace
r = p("CREATE WORKSPACE", requests.post(f"{BASE}/workspace", json={"name":"Physics Test","subject":"Physics"}, headers=headers))
ws_id = r.json()["workspace"]["id"]
print(f"\n>>> WS_ID: {ws_id}")

# 4. Upload file
content = b"""Newton's First Law: An object at rest stays at rest unless acted on by a net force.
Newton's Second Law: Force equals mass times acceleration. F = ma.
Newton's Third Law: For every action there is an equal and opposite reaction.
Force: A push or pull that changes the motion of an object.
Acceleration: The rate of change of velocity over time.
Momentum: The product of mass and velocity. p = mv.
Friction: A force that opposes relative motion between surfaces."""

files = {"file": ("physics.txt", content, "text/plain")}
r = p("UPLOAD FILE", requests.post(f"{BASE}/workspace/{ws_id}/upload", files=files, headers=headers))
upload_data = r.json()
concepts = upload_data.get("concepts", [])
print(f"\n>>> Concepts extracted: {len(concepts)}")
for c in concepts[:3]:
    print(f"    - {c['id']}: {c['name']}")

if not concepts:
    print("No concepts — fetching from /full")
    r = requests.get(f"{BASE}/workspace/{ws_id}/full", headers=headers)
    concepts = r.json().get("concepts", [])

concept_id = concepts[0]["id"] if concepts else None
print(f"\n>>> CONCEPT_ID: {concept_id}")

if not concept_id:
    print("ERROR: No concept ID found, stopping.")
    exit(1)

# 5. Quiz
p("QUIZ", requests.post(f"{BASE}/workspace/{ws_id}/quiz", json={"concept_id": concept_id}, headers=headers))

# 6. Story
p("STORY", requests.post(f"{BASE}/workspace/{ws_id}/story", json={"concept_id": concept_id}, headers=headers))

# 7. Micro-lessons
p("MICRO-LESSONS", requests.post(f"{BASE}/workspace/{ws_id}/micro-lessons", json={"concept_id": concept_id}, headers=headers))

# 8. Tutor
p("TUTOR", requests.post(f"{BASE}/workspace/{ws_id}/tutor", json={"concept_id": concept_id, "message": "Explain this concept simply", "history": []}, headers=headers))

# 9. Progress update
p("UPDATE PROGRESS", requests.post(f"{BASE}/workspace/{ws_id}/progress", json={"concept_id": concept_id, "status": "mastered", "last_mode": "quiz", "score": 0.9}, headers=headers))

# 10. Get progress
p("GET PROGRESS", requests.get(f"{BASE}/workspace/{ws_id}/progress", headers=headers))

# 11. List workspaces
p("LIST WORKSPACES", requests.get(f"{BASE}/workspace", headers=headers))

print("\n\n✅ ALL TESTS COMPLETE")
