import os
import secrets
from datetime import datetime, timezone
from typing import List, Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, Field
from supabase import create_client, Client
from fastapi.middleware.cors import CORSMiddleware

# Load environment variables from .env
dotenv_path = os.path.join(os.path.dirname(__file__), "..", ".env")
load_dotenv(dotenv_path=os.path.abspath(dotenv_path))

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY") 

if not SUPABASE_URL or not SUPABASE_KEY:
     raise RuntimeError("Missing SUPABASE_URL or SUPABASE_KEY environment. Ensure backend/.env exists")

# Initialise Supabase Database Connection
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Initialise FastAPI App Engine
app = FastAPI(
    title="Beat the Bell - Security API",
    description="Anti-Cheat Validation Engine",
    version="1.0.0"
)

# Initialise FastAPI App Engine CORS Middleware (Cross-Origin Resource Sharing)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Constants
MINIMUM_QUIZ_DURATION_SECONDS = 5.0
POINTS_MULTIPLIER = 10  # Points awarded per score percentage
JOIN_CODE_CHARS = "ABCDEFGHJKMPQRSTUVWXYZ23456789"  # Exclude ambiguous characters like I, L, O, 0, 1
JOIN_CODE_LENGTH = 6

def generate_join_code(length: int = JOIN_CODE_LENGTH) -> str:
    """Generate a secure random join code."""
    return ''.join(secrets.choice(JOIN_CODE_CHARS) for _ in range(length))

# Request Payload Schema (Secuity Input Validation)
class QuizSubmission(BaseModel):
    user_id: str
    quiz_id: str
    score: int = Field(..., ge=0, le=100, description="Score must be between 0 and 100")
    start_time: datetime
    end_time: datetime

class CharacterUpdate(BaseModel):
    equipped_outfit: str = Field(..., min_length=1, max_length=50, description="Outfit name must be between 1 and 50 characters")
    equipped_color: str = Field(..., min_length=1, max_length=50, description="Colour name must be between 1 and 50 characters")
    equipped_accessory: str = Field(..., min_length=1, max_length=50, description="Accessory name must be between 1 and 50 characters")
    unlocked_items: Optional[List[str]] = None  # Optional list of unlocked items, can be empty or None

class ClassCreate(BaseModel):
    teacher_id: str
    class_name: str = Field(..., min_length=1, max_length=100, description="Class name must be between 1 and 100 characters")

class ClassJoin(BaseModel):
    student_id: str
    join_code: str = Field(..., min_length=4, max_length=10, description="Join code must be between 4 and 10 characters")


# Quiz Submission Endpoint
@app.post("/api/v1/submit-quiz", status_code=status.HTTP_201_CREATED)
async def submit_quiz(payload: QuizSubmission):
    # 1. Server_side time_delta calculation
    duration = (payload.end_time - payload.start_time).total_seconds()

    # 2. Anti_cheat time validation
    if duration < MINIMUM_QUIZ_DURATION_SECONDS:
            raise HTTPException(
                 status_code=status.HTTP_400_BAD_REQUEST,
                 detail=f"Secuirty Flag: Quiz completed in {duration}s. Less than minimum allowable threshold ({MINIMUM_QUIZ_DURATION_SECONDS}s)."
            )

    # 3. Write validated record into Supabase PostgreSQL
    try:
        response = supabase.table("quiz_scores").insert({
              "user_id": payload.user_id,
              "quiz_id": payload.quiz_id,
              "score": payload.score,
              "time_taken_seconds": duration
         }).execute()

         # 4. Calculaste and award revision points to studnet profile based on score percentage
        points_earned = payload.score * POINTS_MULTIPLIER
        profile_res = supabase.table("profiles").select("points").eq("id", payload.user_id).execute()

        new_total_points = points_earned
        if profile_res.data:
                current_points = profile_res.data[0].get("points", 0)
                new_total_points = current_points + points_earned
                supabase.table("profiles").update({"points": new_total_points}).eq("id", payload.user_id).execute()

        return {
            "status": "success",
            "message": "Score verified and and revision points awarded.",
            "points_earned": points_earned,
            "total_points": new_total_points,
            "data": response.data
        }
    except Exception as e:
        raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Database Error: {str(e)}"
        )

# 2. Fetch Character Customization Endpoint
@app.get ("/api/v1/character/{user_id}", status_code=status.HTTP_200_OK)
async def get_character_customisations(user_id: str):
    try:
        res = supabase.table("character_customisations").select("*").eq("user_id", user_id).execute()

        # Auto-create a default character customisation record if none exists for the user
        if not res.data:
            default_row = {
                "user_id": user_id,
                "equipped_outfit": "school_uniform",
                "equipped_color": "default",
                "equipped_accessory": "none",
                "unlocked_items": ["school_uniform"]
            }
            created = supabase.table("character_customisations").insert(default_row).execute()
            return {
            "status": "success",
            "data": created.data[0]
        }

        return {
            "status": "success",
            "data": res.data[0]    
        }
    except Exception as e:
        raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error fetching character customisation: {str(e)}"
        )

# 3. Update Character Customization Endpoint
@app.put("/api/v1/character/{user_id}", status_code=status.HTTP_200_OK)
async def update_character_customisations(user_id: str, payload: CharacterUpdate):
    try:
        update_data = {
            "user_id": user_id,
            "equipped_outfit": payload.equipped_outfit,
            "equipped_color": payload.equipped_color,
            "equipped_accessory": payload.equipped_accessory,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        if payload.unlocked_items is not None:
            update_data["unlocked_items"] = payload.unlocked_items

        updated = supabase.table("character_customisations").upsert(update_data).execute()

        return {
            "status": "success",
            "message": "Character customisation updated successfully.",
            "data": updated.data[0] if updated.data else None
        }
    except Exception as e:
        raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error updating character customisation: {str(e)}"
        )

# 4. Create New Class Endpoint (Teacher)
@app.post("/api/v1/classes", status_code=status.HTTP_201_CREATED)
async def create_class(payload: ClassCreate):
    try:

        # Veify teacher profile exists and has the correct role
        teacher_res = (
            supabase.table("profiles")
            .select("id, role, school_id")
            .eq("id", payload.teacher_id)
            .execute()  
        )
        
        if not teacher_res.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher profile not found."
            )

        teacher = teacher_res.data[0]
        if teacher.get("role") != "teacher":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only teachers can create classes."
            )

        # Generate a unique join code for the class
        created_class = None
        for _ in range(5):  # Attempt up to 5 times to generate a unique join code
            join_code = generate_join_code()
            try:
                res = supabase.table("classes").insert({
                    "teacher_id": payload.teacher_id,
                    "class_name": payload.class_name,
                    "join_code": join_code,
                    "school_id": teacher.get("school_id")
                }).execute()
                if res.data:
                    created_class = res.data[0]
                    break  # Successfully created class, exit loop
            except Exception as insert_error:
                # If the error is due to a unique constraint violation, continue to generate a new join code
                if "duplicate key value violates unique constraint" in str(insert_error) or "23505" in str(insert_error):
                    continue  # Try again with a new join code
                else:
                    raise insert_error  # Raise other exceptions

        if not created_class:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to generate a unique join code after multiple attempts."
            )

        return {
            "status": "success",
            "message": "Class created successfully.",
            "data": created_class
        }

    except HTTPException as http_exc:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating class: {str(e)}"
        )

# 5. Join Class Endpoint (Student)
@app.post("/api/v1/classes/join", status_code=status.HTTP_201_CREATED)
async def join_class(payload: ClassJoin):
    try:
        normalized_join_code = payload.join_code.strip().upper()

        # Verify student profile exists and has the correct role
        student_res = (
            supabase.table("profiles")
            .select("id, role, school_id")
            .eq("id", payload.student_id)
            .execute()
        )

        if not student_res.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student profile not found."
            )

        student = student_res.data[0]
        if student.get("role") != "student":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only students can join classes."
            )

        # Verify class exists with the provided join code
        class_res = (
            supabase.table("classes")
            .select("*")
            .eq("join_code", normalized_join_code)
            .execute()
        )

        if not class_res.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Class with the provided join code not found."
            )

        class_info = class_res.data[0]

        # Check if the student is already enrolled in the class
        enrollment_res = (
            supabase.table("class_enrollments")
            .select("*")
            .eq("class_id", class_info["id"])
            .eq("student_id", payload.student_id)
            .execute()
        )

        if enrollment_res.data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Student is already enrolled in this class."
            )

        # Enroll the student in the class
        enrollment_insert = supabase.table("class_enrollments").insert({
            "class_id": class_info["id"],
            "student_id": payload.student_id
        }).execute()

        return {
            "status": "success",
            "message": "Student successfully enrolled in the class.",
            "data": enrollment_insert.data[0] if enrollment_insert.data else None
        }

    except HTTPException as http_exc:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error joining class: {str(e)}"
        )

# 6. Get All Classes Owned by Teacher Endpoint
@app.get("/api/v1/teachers/{teacher_id}/classes", status_code=status.HTTP_200_OK)
async def get_teacher_classes(teacher_id: str):
    try:
        # Verify teacher profile exists and has the correct role
        teacher_res = (
            supabase.table("profiles")
            .select("id, role")
            .eq("id", teacher_id)
            .execute()
        )

        if not teacher_res.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher profile not found."
            )

        teacher = teacher_res.data[0]
        if teacher.get("role") != "teacher":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only teachers can view their classes."
            )

        # Fetch all classes owned by the teacher
        classes_res = (
            supabase.table("classes")
            .select("*")
            .eq("teacher_id", teacher_id)
            .execute()
        )

        return {
            "status": "success",
            "data": classes_res.data
        }

    except HTTPException as http_exc:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching classes: {str(e)}"
        )

# 7. Get Students Enrolled and Quiz Scores for a Class Endpoint (Teacher)
@app.get("/api/v1/classes/{class_id}/scores", status_code=status.HTTP_200_OK)
async def get_class_scores(class_id: str, teacher_id: str):
    try:
        # Verify teacher profile exists and has the correct role
        teacher_res = (
            supabase.table("profiles")
            .select("id, role")
            .eq("id", teacher_id)
            .execute()
        )

        if not teacher_res.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher profile not found."
            )

        teacher = teacher_res.data[0]
        if teacher.get("role") != "teacher":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only teachers can view class scores."
            )

        # Verify class exists and is owned by the teacher
        class_res = (
            supabase.table("classes")
            .select("*")
            .eq("id", class_id)
            .eq("teacher_id", teacher_id)
            .execute()
        )

        if not class_res.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Class not found or not owned by the teacher."
            )

        # Fetch students enrolled in the class
        enrollments_res = (
            supabase.table("class_enrollments")
            .select("student_id")
            .eq("class_id", class_id)
            .execute()
        )

        student_ids = [enrollment["student_id"] for enrollment in enrollments_res.data]

        if not student_ids:
            return {
                "status": "success",
                "data": []
            }

        # Fetch quiz scores for enrolled students
        scores_res = (
            supabase.table("quiz_scores")
            .select("*")
            .in_("user_id", student_ids)
            .execute()
        )

        return {
            "status": "success",
            "data": scores_res.data
        }

    except HTTPException as http_exc:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching class scores: {str(e)}"
        )