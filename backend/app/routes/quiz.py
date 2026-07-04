from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Student, Subject, TopicProfile, QuizAttempt
from ..services.quiz_engine import generate_quiz
from ..utils.auth import decode_token

router = APIRouter(prefix="/quiz", tags=["quiz"])


class QuizSubmit(BaseModel):
    subject_id: int
    topic: str
    score: float
    total_questions: int
    wrong_topics: list[str] = []
    difficulty_level: str = "medium"



def _current_student(db: Session, authorization: str):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    student_id = decode_token(authorization.split(" ", 1)[1])["student_id"]
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


@router.get("/{subject_id}")
def get_quiz(subject_id: int, difficulty: str = "medium", authorization: str = Header(default=""), db: Session = Depends(get_db)):
    student = _current_student(db, authorization)
    subject = db.query(Subject).filter(Subject.id == subject_id, Subject.student_id == student.id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    return generate_quiz(subject.name, subject.syllabus_text, n=5, difficulty=difficulty)


@router.post("/submit")
def submit_quiz(payload: QuizSubmit, authorization: str = Header(default=""), db: Session = Depends(get_db)):
    student = _current_student(db, authorization)
    subject = db.query(Subject).filter(Subject.id == payload.subject_id, Subject.student_id == student.id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    attempt = QuizAttempt(
        student_id=student.id,
        subject_id=subject.id,
        topic=payload.topic,
        score=payload.score,
        total_questions=payload.total_questions,
        wrong_topics=",".join(payload.wrong_topics),
        difficulty_level=payload.difficulty_level,
    )
    db.add(attempt)
    db.commit()

    wrong_set = {w.lower() for w in payload.wrong_topics}
    topics = db.query(TopicProfile).filter(TopicProfile.subject_id == subject.id, TopicProfile.student_id == student.id).all()
    for topic in topics:
        if topic.name.lower() in wrong_set:
            topic.quiz_accuracy = max(0, topic.quiz_accuracy * 0.4)
            topic.confidence = max(0, topic.confidence - 15)
        else:
            topic.quiz_accuracy = min(100, max(topic.quiz_accuracy, payload.score))
            topic.confidence = min(100, topic.confidence + 10)
        topic.last_studied_at = datetime.now(timezone.utc)
    db.commit()
    return {"status": "saved"}
