from datetime import date
from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Student, PlacementProfile, Subject, TopicProfile, QuizAttempt, StudySession
from ..services.recommender import recommend
from ..utils.auth import decode_token

router = APIRouter(tags=["dashboard", "placement", "recommend"])


class PlacementPayload(BaseModel):
    target_role: str
    current_skills: str = ""
    weak_areas: str = ""
    target_companies: str = ""


class StudySessionPayload(BaseModel):
    subject_id: int | None = None
    topic: str | None = None
    planned_minutes: int
    completed_minutes: int
    completed: bool = True



def _current_student(db: Session, authorization: str):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    student_id = decode_token(authorization.split(" ", 1)[1])["student_id"]
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


@router.post("/placement/profile")
def save_placement_profile(payload: PlacementPayload, authorization: str = Header(default=""), db: Session = Depends(get_db)):
    student = _current_student(db, authorization)
    profile = db.query(PlacementProfile).filter(PlacementProfile.student_id == student.id).first()
    if not profile:
        profile = PlacementProfile(student_id=student.id)
        db.add(profile)
    profile.target_role = payload.target_role
    profile.current_skills = payload.current_skills
    profile.weak_areas = payload.weak_areas
    profile.target_companies = payload.target_companies
    student.current_mode = "placements"
    student.onboarding_completed = True
    db.commit()
    return {"status": "saved"}


@router.get("/placement/profile")
def get_placement_profile(authorization: str = Header(default=""), db: Session = Depends(get_db)):
    student = _current_student(db, authorization)
    profile = db.query(PlacementProfile).filter(PlacementProfile.student_id == student.id).first()
    if not profile:
        return None
    return {
        "target_role": profile.target_role,
        "current_skills": profile.current_skills,
        "weak_areas": profile.weak_areas,
        "target_companies": profile.target_companies,
        "resources": recommend(profile.current_skills + " " + profile.weak_areas, role=profile.target_role, top_k=6),
        "important_subjects": [
            {"subject": "DSA", "reason": "Almost every coding interview tests problem solving and complexity."},
            {"subject": "OOP", "reason": "Important for code design, Java/C++ interviews, and low-level design."},
            {"subject": "DBMS", "reason": "Important for backend, data, and full-stack roles."},
            {"subject": "OS", "reason": "Frequently asked in systems and backend interviews."},
            {"subject": "CN", "reason": "Helpful for backend, distributed systems, and infrastructure roles."},
        ],
        "practice_questions": [
            f"Explain one project as if you are interviewing for {profile.target_role}.",
            "What are the trade-offs between array, linked list, stack, queue, and hash map?",
            "Design one scalable feature and explain API, DB, and caching choices.",
            "Describe a bug you fixed and how you debugged it.",
        ],
    }


@router.post("/study-session")
def add_study_session(payload: StudySessionPayload, authorization: str = Header(default=""), db: Session = Depends(get_db)):
    student = _current_student(db, authorization)
    session = StudySession(
        student_id=student.id,
        subject_id=payload.subject_id,
        topic=payload.topic,
        planned_minutes=payload.planned_minutes,
        completed_minutes=payload.completed_minutes,
        completed=payload.completed,
    )
    db.add(session)
    if payload.subject_id:
        topics = db.query(TopicProfile).filter(TopicProfile.student_id == student.id, TopicProfile.subject_id == payload.subject_id).all()
        for topic in topics:
            if not payload.topic or topic.name.lower() == (payload.topic or "").lower():
                topic.minutes_studied += payload.completed_minutes
                topic.confidence = min(100, topic.confidence + min(15, payload.completed_minutes / 4))
    db.commit()
    return {"status": "saved"}


@router.get("/dashboard")
def dashboard(authorization: str = Header(default=""), db: Session = Depends(get_db)):
    student = _current_student(db, authorization)
    subjects = db.query(Subject).filter(Subject.student_id == student.id).all()
    attempts = db.query(QuizAttempt).filter(QuizAttempt.student_id == student.id).all()
    sessions = db.query(StudySession).filter(StudySession.student_id == student.id).all()
    topic_profiles = db.query(TopicProfile).filter(TopicProfile.student_id == student.id).all()

    avg_score = round(sum(a.score for a in attempts) / len(attempts), 1) if attempts else 0.0
    total_minutes = sum(s.completed_minutes for s in sessions)
    readiness = round((avg_score * 0.55) + min(45, total_minutes / 10), 1)
    studied_today = sum(s.completed_minutes for s in sessions if s.created_at and s.created_at.date() == date.today())
    weak = sorted(topic_profiles, key=lambda t: (t.quiz_accuracy + t.confidence))[:5]
    return {
        "student": {
            "name": student.name,
            "current_mode": student.current_mode,
            "year_of_study": student.year_of_study,
            "semester": student.semester,
        },
        "stats": {
            "subjects_count": len(subjects),
            "quiz_accuracy": avg_score,
            "readiness_score": readiness,
            "study_minutes_today": studied_today,
            "daily_goal": student.daily_study_goal_minutes,
            "total_study_minutes": total_minutes,
        },
        "weak_topics": [
            {
                "subject_id": w.subject_id,
                "topic": w.name,
                "accuracy": w.quiz_accuracy,
                "confidence": w.confidence,
            }
            for w in weak
        ],
    }


@router.get("/recommend")
def get_recommendations(query: str = "", role: str | None = None):
    return recommend(query=query, role=role, top_k=6)
