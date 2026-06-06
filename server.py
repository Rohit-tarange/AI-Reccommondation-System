from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId
import os
import sys

print(f"Python path: {sys.path}")

app = Flask(__name__, static_folder='.', static_url_path='')
CORS(app)

# MongoDB Connection
mongo_uri = os.environ.get('MONGODB_URI', 'mongodb://localhost:27017/')
try:
    client = MongoClient(mongo_uri, serverSelectionTimeoutMS=2000)
    db = client['edupath_db']
    users_collection = db['users']
    print("MongoDB client initialized")
    
    # Auto-seed admin user
    if not users_collection.find_one({"email": "admin@edupath.ai"}):
        users_collection.insert_one({
            "name": "Administrator",
            "email": "admin@edupath.ai",
            "password": "admin123", # For demonstration; in production, use hashing
            "isAdmin": True
        })
        print("Admin user seeded in database")
except Exception as e:
    print(f"Error: Could not connect to MongoDB. Make sure it's running. Details: {e}")
    # We'll still allow the app to run so it can return 500s instead of crashing
    users_collection = None

@app.route('/')
def index():
    return app.send_static_file('index.html')

@app.route('/health')
def health_check():
    return jsonify({"status": "healthy", "service": "EduPath AI Backend"}), 200

# --- Authentication Endpoints ---

@app.route('/api/register', methods=['POST'])
def register():
    if users_collection is None:
        return jsonify({"error": "Database connection failed. Please check if MongoDB is running."}), 503
    
    data = request.json
    email = data.get('email')
    
    if users_collection.find_one({"email": email}):
        return jsonify({"error": "User already exists"}), 400
    
    user_id = users_collection.insert_one(data).inserted_id
    return jsonify({"message": "User registered successfully", "id": str(user_id)}), 201

@app.route('/api/login', methods=['POST'])
def login():
    if users_collection is None:
        return jsonify({"error": "Database connection failed. Please check if MongoDB is running."}), 503
    
    data = request.json
    email = data.get('email')
    password = data.get('password')
    
    user = users_collection.find_one({"email": email, "password": password})
    if user:
        # Don't send password back
        user['_id'] = str(user['_id'])
        del user['password']
        return jsonify({"user": user}), 200
    else:
        return jsonify({"error": "Invalid credentials"}), 401

# --- Profile & Recommendation Endpoints ---

@app.route('/api/profile/update', methods=['POST'])
def update_profile():
    if users_collection is None:
        return jsonify({"error": "Database connection failed. Please check if MongoDB is running."}), 503
    
    data = request.json
    email = data.get('email')
    academic_data = data.get('academic')
    
    result = users_collection.update_one(
        {"email": email},
        {"$set": {"academic": academic_data}}
    )
    
    if result.modified_count > 0 or result.matched_count > 0:
        # Trigger recommendation logic on the backend
        recommendations = generate_recommendations(academic_data)
        return jsonify({"message": "Profile updated", "recommendations": recommendations}), 200
    else:
        return jsonify({"error": "User not found"}), 404

def generate_recommendations(academic_data):
    marks = academic_data.get('marks', {})
    interests = academic_data.get('interests', [])
    
    courses: list[dict] = []
    careers: list[str] = []

    def get_priority(mark):
        if mark >= 80: return "High Preference"
        elif mark >= 60: return "Medium Preference"
        else: return "Low Preference"

    valid_marks = [m for m in marks.values() if isinstance(m, (int, float))]
    avg_mark = sum(valid_marks) / max(len(valid_marks), 1) if valid_marks else 70
    default_priority = get_priority(avg_mark)

    # Logic based on marks
    math_mark = marks.get('math', 0)
    cs_mark = marks.get('cs', 0)
    if math_mark > 60 or cs_mark > 60:
        score = max(math_mark, cs_mark)
        prio = get_priority(score)
        courses.append({ "title": "B.E. / B.Tech in Computer Science", "provider": "Engineering Colleges", "icon": "code", "priority": prio, "score": score, "roadmap": "B.E. / B.Tech (CS) -> M.E. / M.Tech -> Software Developer" })
        courses.append({ "title": "B.Sc. in Computer Science / IT", "provider": "Science Colleges", "icon": "monitor", "priority": prio, "score": score, "roadmap": "B.Sc. (IT/CS) -> M.Sc. / MCA -> IT Professional" })
        careers.extend(["Software Engineer", "Data Scientist", "IT Consultant"])

    sci_mark = marks.get('science', 0)
    if sci_mark > 60:
        prio = get_priority(sci_mark)
        courses.append({ "title": "B.Sc. in Pure Sciences", "provider": "Science Degree Colleges", "icon": "microscope", "priority": prio, "score": sci_mark, "roadmap": "B.Sc. -> M.Sc. -> Ph.D. / Research Scientist" })
        careers.extend(["Research Assistant", "Lab Technician", "Academic Professor"])
        
    bio_mark = marks.get('bio', 0)
    if bio_mark > 60:
        prio = get_priority(bio_mark)
        courses.append({ "title": "MBBS / BDS", "provider": "Medical Colleges", "icon": "activity", "priority": prio, "score": bio_mark, "roadmap": "NEET Exam -> MBBS -> MD / MS -> Specialist Doctor" })
        courses.append({ "title": "B.Pharm (Bachelor of Pharmacy)", "provider": "Pharmacy Colleges", "icon": "pill", "priority": prio, "score": bio_mark, "roadmap": "B.Pharm -> M.Pharm -> Pharmacist / Drug Researcher" })
        careers.extend(["Medical Doctor", "Pharmacist", "Clinical Researcher"])

    lang_mark = marks.get('lang', 0)
    if lang_mark > 60:
        prio = get_priority(lang_mark)
        courses.append({ "title": "B.A. in English / Languages", "provider": "Arts Colleges", "icon": "book", "priority": prio, "score": lang_mark, "roadmap": "B.A. (Languages) -> M.A. -> Writer / Professor" })
        careers.extend(["Journalist", "Content Writer", "Professor"])

    # Logic based on interests (using average marks for priority)
    interests_lower = [i.lower() for i in interests]
    
    if any(keyword in ' '.join(interests_lower) for keyword in ['business', 'management', 'finance', 'commerce']):
        courses.append({ "title": "B.Com / BBA", "provider": "Commerce/Management Colleges", "icon": "trending-up", "priority": default_priority, "score": avg_mark, "roadmap": "B.Com / BBA -> MBA / CA -> Business Manager / Chartered Accountant" })
        careers.extend(["Financial Analyst", "Business Manager", "Chartered Accountant"])

    if any(keyword in ' '.join(interests_lower) for keyword in ['design', 'art', 'creative']):
        courses.append({ "title": "B.Des (Bachelor of Design)", "provider": "Design Institutes (NID/NIFT)", "icon": "palette", "priority": default_priority, "score": avg_mark, "roadmap": "Entrance Exam -> B.Des -> UI/UX Designer / Product Designer" })
        careers.extend(["Product Designer", "UI/UX Designer", "Creative Director"])

    # --- CIVIL SERVICES OVERRIDE LOGIC ---
    # If the user explicitly mentions UPSC, IAS, IPS, or Civil Services
    if any(keyword in ' '.join(interests_lower) for keyword in ['civil services', 'ias', 'upsc', 'ips']):
        careers.insert(0, "IAS Officer / Civil Servant") # Put it at the very top of careers
        
        # Modify existing course roadmaps to funnel into UPSC
        if courses:
            # Sort courses temporarily by score to find the strongest degree match
            courses.sort(key=lambda x: x['score'], reverse=True)
            top_course = courses[0]
            
            # Extract just the base degree part (e.g. "B.E. (CS)")
            base_degree = top_course['roadmap'].split('->')[0].strip()
            
            # Rewrite the roadmap for their top matched degree to point to Civil Services
            top_course['roadmap'] = f"{base_degree} -> UPSC Preparation -> UPSC Civil Services Exam -> IAS / IPS Officer"
            top_course['priority'] = "High Preference" # Force high priority for their chosen interest
            top_course['icon'] = "landmark"
        else:
             courses.append({ "title": "B.A. (History/Political Science)", "provider": "Top Arts Colleges", "icon": "landmark", "priority": "High Preference", "score": 100, "roadmap": "B.A. -> UPSC Preparation -> UPSC Civil Services Exam -> IAS / IPS Officer" })

    # Default suggestions if nothing triggers
    if not courses:
        courses.append({ "title": "B.A. (General Arts)", "provider": "General Colleges", "icon": "user", "priority": "Low Preference", "score": 0, "roadmap": "B.A. -> Competitive Exams (UPSC/SSC) -> Government Officer" })
        careers.append("Civil Servant / Administrator")

    # Remove duplicates keeping highest score
    unique_courses_map = {}
    for c in courses:
        title = c['title']
        if title not in unique_courses_map or c['score'] > unique_courses_map[title]['score']:
            unique_courses_map[title] = c

    # Sort courses by priority mathematically (score descending)
    sorted_courses = sorted(unique_courses_map.values(), key=lambda x: x['score'], reverse=True)
    
    # Clean up score before sending to frontend
    for c in sorted_courses:
        del c['score']

    return {
        "courses": sorted_courses,
        "careers": list(set(careers))
    }

if __name__ == '__main__':
    app.run(debug=True, port=5000)
