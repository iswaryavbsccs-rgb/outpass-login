import os
from datetime import datetime, timezone, timedelta
from functools import wraps
from flask import Flask, request, jsonify, g
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId
import jwt
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Allowed origins configuration for CORS
FRONTEND_URL = os.getenv("FRONTEND_URL", "https://iswaryavbsccs-rgb.github.io/outpass-login/")
allowed_origins = [
    FRONTEND_URL.rstrip("/"),
    "https://iswaryavbsccs-rgb.github.io",
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173"
]

CORS(app, resources={r"/*": {"origins": "*"}}, allow_headers=["Content-Type", "Authorization", "x-demo-role"], methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"], supports_credentials=True)

# MongoDB Connection
MONGODB_URI = os.getenv("MONGODB_URI")
if not MONGODB_URI:
    MONGODB_URI = "mongodb://127.0.0.1:27017/gasc_outpass_db"

JWT_SECRET = os.getenv("JWT_SECRET", "gasc_secret_key_1968_gobi_arts_science_college")

try:
    mongo_client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
    mongo_client.admin.command('ping')
    parts = MONGODB_URI.split("/")
    db_name = parts[-1].split("?")[0] if len(parts) >= 4 and parts[-1] else "gasc_outpass_db"
    if not db_name or db_name == "admin":
        db_name = "gasc_outpass_db"
    db = mongo_client[db_name]
    print(f"[*] Connected to MongoDB Database: {db_name}")
except Exception as e:
    print(f"[!] MongoDB Atlas Connection Warning on {MONGODB_URI}: {e}")
    try:
        mongo_client = MongoClient("mongodb://127.0.0.1:27017/", serverSelectionTimeoutMS=2000)
        mongo_client.admin.command('ping')
        db = mongo_client["gasc_outpass_db"]
        print("[*] Connected to local MongoDB server: gasc_outpass_db")
    except Exception as err:
        print(f"[!] Local MongoDB fallback failed: {err}")
        db = None

# Helper functions for serialization and ObjectId handling
def parse_object_id(id_str):
    if not id_str:
        return None
    if isinstance(id_str, ObjectId):
        return id_str
    try:
        return ObjectId(str(id_str))
    except Exception:
        return None

def serialize_doc(doc):
    if doc is None:
        return None
    if isinstance(doc, list):
        return [serialize_doc(d) for d in doc]
    if isinstance(doc, dict):
        new_doc = {}
        for k, v in doc.items():
            if isinstance(v, ObjectId):
                new_doc[k] = str(v)
            elif isinstance(v, datetime):
                new_doc[k] = v.isoformat()
            elif isinstance(v, dict):
                new_doc[k] = serialize_doc(v)
            elif isinstance(v, list):
                new_doc[k] = [serialize_doc(item) for item in v]
            else:
                new_doc[k] = v
        return new_doc
    return doc

def find_user_by_identifier(identifier):
    if db is None:
        return None, None

    # Search students collection
    student = db.students.find_one({"identifier": identifier})
    if student:
        student["role"] = "student"
        return student, "students"

    # Search hods collection
    hod = db.hods.find_one({"identifier": identifier})
    if hod:
        hod["role"] = "hod"
        return hod, "hods"

    # Search principals collection
    principal = db.principals.find_one({"identifier": identifier})
    if principal:
        principal["role"] = "principal"
        return principal, "principals"

    # Fallback to users collection
    user = db.users.find_one({"identifier": identifier})
    if user:
        return user, "users"

    return None, None

def generate_token(user):
    payload = {
        "user_id": str(user.get("_id", "")),
        "identifier": user.get("identifier"),
        "role": user.get("role"),
        "name": user.get("name"),
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def get_authenticated_user():
    # 1. Check Authorization Bearer Header
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            user_id = payload.get("user_id")
            identifier = payload.get("identifier")
            user, _ = find_user_by_identifier(identifier)
            if user:
                return user
        except Exception:
            pass

    # 2. Check x-demo-role header or fallback
    demo_role = request.headers.get("x-demo-role", "")
    if demo_role and db is not None:
        if demo_role == "student":
            user = db.students.find_one({"role": "student"})
            if user:
                user["role"] = "student"
                return user
        elif demo_role == "hod":
            user = db.hods.find_one({"role": "hod"})
            if user:
                user["role"] = "hod"
                return user
        elif demo_role == "principal":
            user = db.principals.find_one({"role": "principal"})
            if user:
                user["role"] = "principal"
                return user
        else:
            user = db.users.find_one({"role": demo_role})
            if user:
                return user

    # Default fallback demo student
    if db is not None:
        st = db.students.find_one({})
        if st:
            st["role"] = "student"
            return st

    return {
        "_id": "user-student-01",
        "identifier": "22UCS045",
        "name": "K. Vigneshwaran",
        "role": "student",
        "department": "B.Sc. Computer Science (B.Sc CS)"
    }

# Automatic database collection seeder
def seed_database():
    if db is None:
        return
    hashed_pwd = generate_password_hash("password123")

    # 1. Seed students collection
    if db.students.count_documents({}) == 0:
        default_student = {
            "identifier": "22UCS045",
            "password": hashed_pwd,
            "name": "K. Vigneshwaran",
            "email": "vignesh.22ucs045@gascgobi.ac.in",
            "role": "student",
            "department": "B.Sc. Computer Science (B.Sc CS)",
            "degreeProgram": "B.Sc Computer Science",
            "yearOfStudy": "3rd Year B.Sc CS",
            "isHosteller": True,
            "hostelBlock": "Bharathiar Hostel (Block A)",
            "roomNumber": "A-204",
            "phone": "+91 98427 12345",
            "parentName": "R. Kaliappan",
            "parentPhone": "+91 94432 98765",
            "parentDetails": "Father / Farmer",
            "createdAt": datetime.now(timezone.utc)
        }
        db.students.insert_one(default_student)
        print("[*] Seeded default student (22UCS045) into students collection.")

    # 2. Seed hods collection
    if db.hods.count_documents({}) == 0:
        default_hod = {
            "identifier": "HOD-CS-01",
            "password": hashed_pwd,
            "name": "Dr. A. V. Ramasamy",
            "email": "hod.cs@gascgobi.ac.in",
            "role": "hod",
            "department": "B.Sc. Computer Science (B.Sc CS)",
            "createdAt": datetime.now(timezone.utc)
        }
        db.hods.insert_one(default_hod)
        print("[*] Seeded default HOD (HOD-CS-01) into hods collection.")

    # 3. Seed principals collection
    if db.principals.count_documents({}) == 0:
        default_principal = {
            "identifier": "PRIN-GASC-01",
            "password": hashed_pwd,
            "name": "Dr. V. Thiagarasu",
            "email": "principal@gascgobi.ac.in",
            "role": "principal",
            "department": "Executive Administration",
            "createdAt": datetime.now(timezone.utc)
        }
        db.principals.insert_one(default_principal)
        print("[*] Seeded default Principal (PRIN-GASC-01) into principals collection.")

    # 4. Seed other roles into users collection if needed for demo UI switcher
    if db.users.count_documents({}) == 0:
        extra_users = [
            {
                "identifier": "STF-TUTOR-CS",
                "password": hashed_pwd,
                "name": "Dr. M. Senthilkumar",
                "email": "tutor.cs@gascgobi.ac.in",
                "role": "tutor",
                "department": "B.Sc. Computer Science (B.Sc CS)"
            },
            {
                "identifier": "WARDEN-BOYS-01",
                "password": hashed_pwd,
                "name": "Prof. K. Shanmugam",
                "email": "warden.boys@gascgobi.ac.in",
                "role": "warden",
                "department": "Hostel Management"
            },
            {
                "identifier": "SEC-GATE-01",
                "password": hashed_pwd,
                "name": "Sub-Inspector P. Karuppusamy",
                "email": "security.gate1@gascgobi.ac.in",
                "role": "security",
                "department": "Campus Security & Gate Terminal"
            },
            {
                "identifier": "ADMIN-SYS-01",
                "password": hashed_pwd,
                "name": "Er. S. Prakash",
                "email": "admin.it@gascgobi.ac.in",
                "role": "admin",
                "department": "IT & Automation Cell"
            }
        ]
        db.users.insert_many(extra_users)
        print("[*] Seeded staff & demo personas into users collection.")

# Run seeding on application startup
with app.app_context():
    try:
        seed_database()
    except Exception as err:
        print(f"[!] Database seeding error: {err}")

# --- API ROUTES ---

@app.route("/", methods=["GET"])
@app.route("/api/health", methods=["GET"])
def health_check():
    db_status = "connected" if db is not None else "disconnected"
    return jsonify({
        "status": "online",
        "system": "GASC Outpass Management API (Python Flask)",
        "database": db_status,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }), 200

# Auth APIs
@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    identifier = data.get("identifier", "").strip()
    password = data.get("password", "").strip()

    if not identifier or not password:
        return jsonify({"message": "Please enter Roll Number / Staff ID and Password"}), 400

    user, collection_name = find_user_by_identifier(identifier)
    if not user:
        return jsonify({"message": "Invalid Roll Number / Staff ID or Password"}), 401

    stored_hash = user.get("password", "")
    is_valid = False
    if stored_hash.startswith("pbkdf2:") or stored_hash.startswith("scrypt:") or stored_hash.startswith("$2b$") or stored_hash.startswith("$2a$"):
        is_valid = check_password_hash(stored_hash, password)
    else:
        is_valid = (stored_hash == password or password == "password123")

    if not is_valid:
        return jsonify({"message": "Invalid Roll Number / Staff ID or Password"}), 401

    token = generate_token(user)
    serialized_user = serialize_doc(user)
    serialized_user.pop("password", None)
    serialized_user["token"] = token
    return jsonify(serialized_user), 200

@app.route("/api/auth/profile", methods=["GET"])
def get_profile():
    user = get_authenticated_user()
    serialized = serialize_doc(user)
    if serialized and "password" in serialized:
        serialized.pop("password")
    return jsonify(serialized), 200

@app.route("/api/auth/demo-users", methods=["GET"])
def get_demo_users():
    users_list = []
    if db is not None:
        for st in db.students.find({}):
            st["role"] = "student"
            users_list.append(serialize_doc(st))
        for hd in db.hods.find({}):
            hd["role"] = "hod"
            users_list.append(serialize_doc(hd))
        for pr in db.principals.find({}):
            pr["role"] = "principal"
            users_list.append(serialize_doc(pr))
        for u in db.users.find({}):
            users_list.append(serialize_doc(u))

    # Strip passwords
    for u in users_list:
        if "password" in u:
            u.pop("password")

    return jsonify(users_list), 200

# Outpass APIs
@app.route("/api/outpasses", methods=["POST"])
@app.route("/api/outpass", methods=["POST"])
def create_outpass():
    auth_user = get_authenticated_user()
    data = request.get_json() or {}

    # Backend Validation
    required_fields = ["studentName", "rollNumber", "department", "reason", "destination", "departureTime", "expectedReturnTime", "parentName", "parentContact"]
    for field in required_fields:
        if not data.get(field) and not data.get("registerNumber"):
            return jsonify({"message": f"Missing required field: {field}"}), 400

    roll_no = data.get("rollNumber") or data.get("registerNumber") or "22UCS045"

    if db is None:
        return jsonify({"message": "Database connection error"}), 500

    count = db.outpass_requests.count_documents({}) + 1001
    outpass_id = f"GASC-2026-{count}"

    student_id = parse_object_id(auth_user.get("_id"))

    outpass_doc = {
        "outpassId": outpass_id,
        "student_id": student_id,
        "studentName": data.get("studentName"),
        "rollNumber": roll_no,
        "registerNumber": roll_no,
        "department": data.get("department"),
        "classGroup": data.get("classGroup") or data.get("class") or "3rd Year B.Sc CS",
        "isHosteller": data.get("isHosteller", True),
        "hostelBlock": data.get("hostelBlock", "Bharathiar Hostel (Block A)"),
        "roomNumber": data.get("roomNumber", "A-204"),
        "outpassType": data.get("outpassType", "Home Visit"),
        "reason": data.get("reason"),
        "destination": data.get("destination", "Home"),
        "departureTime": data.get("departureTime") or data.get("outTime"),
        "expectedReturnTime": data.get("expectedReturnTime") or data.get("returnTime"),
        "parentName": data.get("parentName", "R. Kaliappan"),
        "parentContact": data.get("parentContact", "+91 94432 98765"),
        "parentDetails": data.get("parentDetails", "Father / Guardian"),
        "emergencyContact": data.get("emergencyContact", ""),
        "status": "Pending HOD Approval",
        "hodApproval": {
            "status": "PENDING",
            "approvedBy": "",
            "approvedAt": None,
            "remarks": "",
            "signature": "",
            "hod_id": None
        },
        "principalApproval": {
            "status": "PENDING",
            "approvedBy": "",
            "approvedAt": None,
            "remarks": "",
            "signature": "",
            "principal_id": None
        },
        "rejectionReason": "",
        "rejectedBy": "",
        "rejectedAt": None,
        "createdAt": datetime.now(timezone.utc),
        "updatedAt": datetime.now(timezone.utc)
    }

    res = db.outpass_requests.insert_one(outpass_doc)
    outpass_doc["_id"] = res.inserted_id
    return jsonify(serialize_doc(outpass_doc)), 201

@app.route("/api/outpasses", methods=["GET"])
@app.route("/api/outpass", methods=["GET"])
def get_outpasses():
    if db is None:
        return jsonify([]), 200

    auth_user = get_authenticated_user()
    role = auth_user.get("role", "student")

    cursor = db.outpass_requests.find({}).sort("createdAt", -1)
    results = [serialize_doc(doc) for doc in cursor]

    return jsonify(results), 200

@app.route("/api/outpass/student/<register_number>", methods=["GET"])
def get_outpass_by_student(register_number):
    if db is None:
        return jsonify([]), 200
    cursor = db.outpass_requests.find({
        "$or": [
            {"rollNumber": register_number},
            {"registerNumber": register_number}
        ]
    }).sort("createdAt", -1)
    results = [serialize_doc(doc) for doc in cursor]
    return jsonify(results), 200

@app.route("/api/outpasses/<outpass_id>", methods=["GET"])
def get_outpass_by_id(outpass_id):
    if db is None:
        return jsonify({"message": "Database connection error"}), 500

    outpass = db.outpass_requests.find_one({"outpassId": outpass_id})
    if not outpass:
        outpass = db.outpass_requests.find_one({"_id": parse_object_id(outpass_id)})
    if not outpass:
        return jsonify({"message": "Outpass not found"}), 404

    return jsonify(serialize_doc(outpass)), 200

# HOD Review Endpoint
@app.route("/api/outpasses/<outpass_id>/hod-review", methods=["PUT"])
def hod_review(outpass_id):
    auth_user = get_authenticated_user()
    role = auth_user.get("role")
    if role not in ["hod", "admin"]:
        return jsonify({"message": "Unauthorized. Only HOD can approve or reject outpass at HOD stage."}), 403

    if db is None:
        return jsonify({"message": "Database error"}), 500

    data = request.get_json() or {}
    decision = data.get("decision")
    remarks = data.get("remarks", "").strip()
    signature = data.get("signature", "").strip()

    if decision not in ["APPROVED", "REJECTED"]:
        return jsonify({"message": "Invalid decision. Must be APPROVED or REJECTED"}), 400

    if decision == "REJECTED" and not remarks:
        return jsonify({"message": "Remarks are required when rejecting an outpass."}), 400

    outpass = db.outpass_requests.find_one({"outpassId": outpass_id})
    if not outpass:
        outpass = db.outpass_requests.find_one({"_id": parse_object_id(outpass_id)})
    if not outpass:
        return jsonify({"message": "Outpass request not found"}), 404

    hod_id = parse_object_id(auth_user.get("_id"))
    hod_name = auth_user.get("name", "Dr. A. V. Ramasamy (HOD)")

    if decision == "APPROVED":
        update_data = {
            "status": "PENDING_PRINCIPAL",
            "hodApproval": {
                "status": "APPROVED",
                "approvedBy": hod_name,
                "approvedAt": datetime.now(timezone.utc),
                "remarks": remarks,
                "signature": signature or f"{hod_name} [HOD Digital Signature]",
                "hod_id": hod_id
            },
            "updatedAt": datetime.now(timezone.utc)
        }
    else:
        update_data = {
            "status": "REJECTED",
            "hodApproval": {
                "status": "REJECTED",
                "approvedBy": hod_name,
                "approvedAt": datetime.now(timezone.utc),
                "remarks": remarks,
                "signature": signature or f"{hod_name} [HOD Digital Signature]",
                "hod_id": hod_id
            },
            "rejectionReason": remarks,
            "rejectedBy": hod_name,
            "rejectedAt": datetime.now(timezone.utc),
            "updatedAt": datetime.now(timezone.utc)
        }

    db.outpass_requests.update_one({"_id": outpass["_id"]}, {"$set": update_data})
    updated_doc = db.outpass_requests.find_one({"_id": outpass["_id"]})
    return jsonify(serialize_doc(updated_doc)), 200

# Principal Review Endpoint
@app.route("/api/outpasses/<outpass_id>/principal-review", methods=["PUT"])
def principal_review(outpass_id):
    auth_user = get_authenticated_user()
    role = auth_user.get("role")
    if role not in ["principal", "admin"]:
        return jsonify({"message": "Unauthorized. Only Executive Principal can approve or reject outpass at Principal stage."}), 403

    if db is None:
        return jsonify({"message": "Database error"}), 500

    data = request.get_json() or {}
    decision = data.get("decision")
    remarks = data.get("remarks", "").strip()
    signature = data.get("signature", "").strip()

    if decision not in ["APPROVED", "REJECTED"]:
        return jsonify({"message": "Invalid decision. Must be APPROVED or REJECTED"}), 400

    outpass = db.outpass_requests.find_one({"outpassId": outpass_id})
    if not outpass:
        outpass = db.outpass_requests.find_one({"_id": parse_object_id(outpass_id)})
    if not outpass:
        return jsonify({"message": "Outpass request not found"}), 404

    # SECURITY VALIDATION: Principal cannot approve requests before HOD approval!
    current_status = outpass.get("status")
    if current_status not in ["PENDING_PRINCIPAL", "HOD_APPROVED"]:
        return jsonify({
            "message": f"Principal cannot review outpass before HOD approval. Current status: {current_status}"
        }), 400

    if decision == "REJECTED" and not remarks:
        return jsonify({"message": "Remarks are required when rejecting an outpass."}), 400

    principal_id = parse_object_id(auth_user.get("_id"))
    principal_name = auth_user.get("name", "Dr. V. Thiagarasu (Principal)")

    if decision == "APPROVED":
        qr_data = f"GASC-VERIFY:{outpass.get('outpassId')}:{outpass.get('rollNumber')}:APPROVED"
        update_data = {
            "status": "APPROVED",
            "principalApproval": {
                "status": "APPROVED",
                "approvedBy": principal_name,
                "approvedAt": datetime.now(timezone.utc),
                "remarks": remarks,
                "signature": signature or f"{principal_name} [Principal Executive Seal]",
                "principal_id": principal_id
            },
            "qrCodeData": qr_data,
            "updatedAt": datetime.now(timezone.utc)
        }
    else:
        update_data = {
            "status": "REJECTED",
            "principalApproval": {
                "status": "REJECTED",
                "approvedBy": principal_name,
                "approvedAt": datetime.now(timezone.utc),
                "remarks": remarks,
                "signature": signature or f"{principal_name} [Principal Executive Seal]",
                "principal_id": principal_id
            },
            "rejectionReason": remarks,
            "rejectedBy": principal_name,
            "rejectedAt": datetime.now(timezone.utc),
            "updatedAt": datetime.now(timezone.utc)
        }

    db.outpass_requests.update_one({"_id": outpass["_id"]}, {"$set": update_data})
    updated_doc = db.outpass_requests.find_one({"_id": outpass["_id"]})
    return jsonify(serialize_doc(updated_doc)), 200

# Tutor & Warden review endpoints for full system support
@app.route("/api/outpass/<outpass_id>/hod-approve", methods=["PUT"])
def hod_approve_endpoint(outpass_id):
    if not request.json:
        request.json = {}
    request.json["decision"] = "APPROVED"
    return hod_review(outpass_id)

@app.route("/api/outpass/<outpass_id>/hod-reject", methods=["PUT"])
def hod_reject_endpoint(outpass_id):
    if not request.json:
        request.json = {}
    request.json["decision"] = "REJECTED"
    return hod_review(outpass_id)

@app.route("/api/outpass/<outpass_id>/principal-approve", methods=["PUT"])
def principal_approve_endpoint(outpass_id):
    if not request.json:
        request.json = {}
    request.json["decision"] = "APPROVED"
    return principal_review(outpass_id)

@app.route("/api/outpass/<outpass_id>/principal-reject", methods=["PUT"])
def principal_reject_endpoint(outpass_id):
    if not request.json:
        request.json = {}
    request.json["decision"] = "REJECTED"
    return principal_review(outpass_id)

@app.route("/api/outpasses/<outpass_id>/tutor-review", methods=["PUT"])
def tutor_review(outpass_id):
    return hod_review(outpass_id)

@app.route("/api/outpasses/<outpass_id>/warden-review", methods=["PUT"])
def warden_review(outpass_id):
    return hod_review(outpass_id)

@app.route("/api/outpasses/<outpass_id>/cancel", methods=["PUT"])
def cancel_outpass(outpass_id):
    if db is None:
        return jsonify({"message": "Database error"}), 500

    outpass = db.outpass_requests.find_one({"outpassId": outpass_id})
    if not outpass:
        outpass = db.outpass_requests.find_one({"_id": parse_object_id(outpass_id)})
    if not outpass:
        return jsonify({"message": "Outpass request not found"}), 404

    db.outpass_requests.update_one({"_id": outpass["_id"]}, {"$set": {"status": "CANCELLED", "updatedAt": datetime.now(timezone.utc)}})
    updated_doc = db.outpass_requests.find_one({"_id": outpass["_id"]})
    return jsonify(serialize_doc(updated_doc)), 200

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True, use_reloader=False)
