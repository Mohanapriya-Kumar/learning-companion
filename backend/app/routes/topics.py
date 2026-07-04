import re
from collections import Counter
from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Student, Subject, TopicProfile
from ..services.priority_engine import prioritize
from ..utils.auth import decode_token

router = APIRouter(prefix="/subjects", tags=["subjects"])

STOP = {"and", "the", "for", "with", "into", "from", "that", "this", "module", "unit", "introduction", "basics", "using"}


class SubjectPayload(BaseModel):
    name: str
    syllabus_text: str
    previous_paper_text: str | None = None
    preparation_type: str = "full"
    preparation_scope: str | None = None
    target_minutes_per_day: int = 60



def _current_student(db: Session, authorization: str):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    student_id = decode_token(authorization.split(" ", 1)[1])["student_id"]
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


def extract_topics(syllabus_text: str, previous_paper_text: str | None = None):
    lines = [x.strip() for x in re.split(r"\n+|;", syllabus_text or "") if x.strip()]
    topics = []
    module_name = None
    for line in lines:
        if re.search(r"module|unit", line, re.I):
            module_name = line.strip()
            continue
        for part in re.split(r",|•|-", line):
            p = re.sub(r"\s+", " ", part).strip(" .:")
            if len(p) >= 4:
                topics.append((module_name, p))
    if not topics:
        words = [w.strip().title() for w in re.findall(r"[A-Za-z][A-Za-z+ ]{3,}", syllabus_text or "") if w.lower() not in STOP]
        topics = [(None, w) for w in words[:10]]
    paper_terms = Counter()
    for term in re.findall(r"[A-Za-z][A-Za-z+ ]{3,}", previous_paper_text or ""):
        cleaned = term.strip().lower()
        if cleaned not in STOP:
            paper_terms[cleaned] += 1
    rows = []
    for idx, (module, name) in enumerate(topics[:25]):
        nlow = name.lower()
        weight = 0
        for term, count in paper_terms.items():
            if term in nlow or nlow in term:
                weight += count
        difficulty = 2.0 + min(3.0, len(name.split()) * 0.35)
        importance = 3.0 + (1 if weight > 0 else 0) + (1 if idx < 5 else 0)
        rows.append({
            "name": name,
            "module": module,
            "importance": min(5.0, importance),
            "difficulty": round(difficulty, 1),
            "weight_from_papers": float(min(3, weight)),
        })
    # dedup by lower name
    dedup = []
    seen = set()
    for row in rows:
        key = row["name"].lower()
        if key not in seen:
            seen.add(key)
            dedup.append(row)
    return dedup


@router.post("")
def create_subject(payload: SubjectPayload, authorization: str = Header(default=""), db: Session = Depends(get_db)):
    student = _current_student(db, authorization)
    subject = Subject(
        student_id=student.id,
        name=payload.name,
        syllabus_text=payload.syllabus_text,
        previous_paper_text=payload.previous_paper_text,
        preparation_type=payload.preparation_type,
        preparation_scope=payload.preparation_scope,
        target_minutes_per_day=payload.target_minutes_per_day,
    )
    db.add(subject)
    db.commit()
    db.refresh(subject)

    for row in extract_topics(payload.syllabus_text, payload.previous_paper_text):
        db.add(TopicProfile(student_id=student.id, subject_id=subject.id, **row))
    db.commit()
    return {"status": "created", "subject_id": subject.id}


@router.get("")
def list_subjects(authorization: str = Header(default=""), db: Session = Depends(get_db)):
    student = _current_student(db, authorization)
    subjects = db.query(Subject).filter(Subject.student_id == student.id).order_by(Subject.id.desc()).all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "syllabus_text": s.syllabus_text,
            "previous_paper_text": s.previous_paper_text,
            "preparation_type": s.preparation_type,
            "preparation_scope": s.preparation_scope,
            "target_minutes_per_day": s.target_minutes_per_day,
        }
        for s in subjects
    ]


@router.get("/{subject_id}/priorities")
def subject_priorities(subject_id: int, authorization: str = Header(default=""), db: Session = Depends(get_db)):
    student = _current_student(db, authorization)
    rows = db.query(TopicProfile).filter(TopicProfile.student_id == student.id, TopicProfile.subject_id == subject_id).all()
    if not rows:
        raise HTTPException(status_code=404, detail="No topics found for subject")
    payload = [
        {
            "id": r.id,
            "name": r.name,
            "module": r.module,
            "importance": r.importance,
            "difficulty": r.difficulty,
            "confidence": r.confidence,
            "quiz_accuracy": r.quiz_accuracy,
            "minutes_studied": r.minutes_studied,
            "weight_from_papers": r.weight_from_papers,
            "last_studied_at": r.last_studied_at.isoformat() if r.last_studied_at else None,
        }
        for r in rows
    ]
    return prioritize(payload)
