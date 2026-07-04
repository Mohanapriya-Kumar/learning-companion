from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Student, Subject, QuizAttempt, StudySession
from ..utils.auth import hash_password, verify_password, create_token, decode_token

router = APIRouter(prefix="/auth", tags=["auth"])


class RegisterPayload(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginPayload(BaseModel):
    email: EmailStr
    password: str


class ModePayload(BaseModel):
    mode: str
    year_of_study: Optional[str] = None
    semester: Optional[str] = None
    daily_study_goal_minutes: int = 60



def _current_student(db: Session, authorization: str):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.split(" ", 1)[1]
    student_id = decode_token(token)["student_id"]
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


@router.post("/register")
def register(payload: RegisterPayload, db: Session = Depends(get_db)):
    if db.query(Student).filter(Student.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    student = Student(name=payload.name, email=payload.email, password_hash=hash_password(payload.password))
    db.add(student)
    db.commit()
    db.refresh(student)
    return {"token": create_token(student.id), "student": {"id": student.id, "name": student.name, "email": student.email}}


@router.post("/login")
def login(payload: LoginPayload, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.email == payload.email).first()
    if not student or not verify_password(payload.password, student.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {"token": create_token(student.id), "student": {"id": student.id, "name": student.name, "email": student.email}}


@router.get("/me")
def me(authorization: str = Header(default=""), db: Session = Depends(get_db)):
    student = _current_student(db, authorization)
    subjects = db.query(Subject).filter(Subject.student_id == student.id).all()
    attempts = db.query(QuizAttempt).filter(QuizAttempt.student_id == student.id).all()
    sessions = db.query(StudySession).filter(StudySession.student_id == student.id).all()
    return {
        "id": student.id,
        "name": student.name,
        "email": student.email,
        "current_mode": student.current_mode,
        "year_of_study": student.year_of_study,
        "semester": student.semester,
        "daily_study_goal_minutes": student.daily_study_goal_minutes,
        "onboarding_completed": student.onboarding_completed,
        "subjects_count": len(subjects),
        "quiz_attempts": len(attempts),
        "study_sessions": len(sessions),
    }


@router.post("/mode")
def save_mode(payload: ModePayload, authorization: str = Header(default=""), db: Session = Depends(get_db)):
    student = _current_student(db, authorization)
    if payload.mode not in {"exams", "placements"}:
        raise HTTPException(status_code=400, detail="Mode must be exams or placements")
    student.current_mode = payload.mode
    student.year_of_study = payload.year_of_study
    student.semester = payload.semester
    student.daily_study_goal_minutes = payload.daily_study_goal_minutes
    student.onboarding_completed = True
    db.commit()
    return {"status": "saved", "mode": student.current_mode}
