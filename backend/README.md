# Beat the Bell

Backend API and Database schema for **Beat the Bell**, a GCSE revision game with server-side anti-cheat validation, character customisation, and a Teacher Dashboard.

## Tech Stack

- **Backend:** Python, FastAPI, Pydantic, Uvicorn
- **Database:** Supabase (PostgreSQL)

## Project Structure

```text
beat-the-bell/
├── backend/
│   ├── app/
│   │   └── main.py         # FastAPI application and endpoints
│   ├── .env.example        # Environment variable template
│   └── requirements.txt    # Python dependencies
└── ...
```

## Getting Started (Backend)

1. **Navigate to the backend folder:**

```bash
cd backend
```

2. **Create and activate a virtual environment:**

```bash
python -m venv .venv
# Windows (PowerShell)
.\.venv\Scripts\Aactivate.ps1
# macos / Linux
source .venv/bin/activate
```

3. **Install dependencies:**

```bash
pip install -r requirements.txt
```

4. **Configure environment variables:**
   Create `backend/.env` with your Supabse project credentials:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_service_or_anon_key
```

5. **Run the API server:**

```bash
uvicorn app.main:app --reload
```

Interactive Swagger UI docs will be available at `http://127.0.0.1:8000/docs`.

## CORS

Allowed origins are currently configured for:

- `http://localhost:5173`
- `http://127.0.0.1:5173`

## API Endpoints

### Anti-Cheat and Quizzes

- **`POST /api/v1/submit-quiz`**
  Validates quiz duration server-side (rejects attempts under `5.0` seconds with `400 Bad Request`), saves the score to `quiz_scores`, and awards revision points(`score * 10`) to `profiles`.
  - Body: `{ user_id, quiz_id, score (0-100), start_time, end_time }`
  - Returns: `201 Created`

### Character Customisation

- **`GET /api/v1/character/{user_id}`**
  Fetches a user's character customisation. Auto-creates a default row (`school_uniform`, `default`, `none`) if one does not exist.
  - Returns `200 OK`

- **`PUT /api/v1/character/{user_id}`**
  Updates or inserts a user's equipped outfit, colour, accessory, and optional `unlocked_items`.
  - Body: `{ equipped_outfit, equipped_color, equipped_accessory, unlcoked_items? }`
  - Returns: `200 OK`

### Teacher Dashboard and Classes

- **`POST /api/v1/classes`**
  Teacher-only endpoint that creates a new class and generates a unique, unambiguous 6-character `join_code` (excluding `I, L, O, 0, 1`).
  - Body: `{ teacher_id, class_name }`
  - Returns: `201 Created` (`403` if not a teacher, `404` if profile not found)

- **`POST /api/v1/classes/join`**
  Student-only endpoint to enroll in a class using its `join_code`.
  - Body: `{ student_id, join_code }`
  - Returns: `201 Created` (`400` if already enrolled, `403` if not a student, `404` if class or profile not found)

- **`GET /api/v1/teachers/{teacher_id}/classes`**
  Lists all classes owned by a teacher. _(Note: plural `teachers` in path.)_
  - Returns: `200 OK` (`403` if not a teacher, `404` if profile not found)

- **`GET /api/v1/classes/{class_id}/scores?teacher_id={teacher_id}`**
  Returns quiz scores for all students enrolled in a teacher's class (returns `[]` if no students are enrolled yet).
  - Returns: `200 OK` (`403` if not a teacher, `404` if class not found or not owned by teacher)
