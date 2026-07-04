from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    current_mode = Column(String, nullable=True)  # exams | placements
    onboarding_completed = Column(Boolean, default=False)
    year_of_study = Column(String, nullable=True)
    semester = Column(String, nullable=True)
    daily_study_goal_minutes = Column(Integer, default=60)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    subjects = relationship("Subject", back_populates="student", cascade="all, delete-orphan")
    attempts = relationship("QuizAttempt", back_populates="student", cascade="all, delete-orphan")
    sessions = relationship("StudySession", back_populates="student", cascade="all, delete-orphan")
    placement_profile = relationship("PlacementProfile", back_populates="student", uselist=False, cascade="all, delete-orphan")


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    name = Column(String, nullable=False)
    syllabus_text = Column(Text, nullable=False)
    previous_paper_text = Column(Text, nullable=True)
    preparation_type = Column(String, default="full")
    preparation_scope = Column(String, nullable=True)
    target_minutes_per_day = Column(Integer, default=60)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    student = relationship("Student", back_populates="subjects")
    topic_profiles = relationship("TopicProfile", back_populates="subject", cascade="all, delete-orphan")


class TopicProfile(Base):
    __tablename__ = "topic_profiles"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False, index=True)
    name = Column(String, nullable=False)
    module = Column(String, nullable=True)
    importance = Column(Float, default=1.0)
    difficulty = Column(Float, default=2.0)
    confidence = Column(Float, default=0.0)
    quiz_accuracy = Column(Float, default=0.0)
    minutes_studied = Column(Integer, default=0)
    weight_from_papers = Column(Float, default=0.0)
    last_studied_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    subject = relationship("Subject", back_populates="topic_profiles")


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=True, index=True)
    topic = Column(String, nullable=False)
    score = Column(Float, nullable=False)
    total_questions = Column(Integer, default=0)
    wrong_topics = Column(Text, nullable=True)
    difficulty_level = Column(String, default="medium")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    student = relationship("Student", back_populates="attempts")


class StudySession(Base):
    __tablename__ = "study_sessions"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=True, index=True)
    topic = Column(String, nullable=True)
    planned_minutes = Column(Integer, default=0)
    completed_minutes = Column(Integer, default=0)
    completed = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    student = relationship("Student", back_populates="sessions")


class PlacementProfile(Base):
    __tablename__ = "placement_profiles"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, unique=True)
    target_role = Column(String, nullable=False)
    current_skills = Column(Text, nullable=True)
    weak_areas = Column(Text, nullable=True)
    target_companies = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    student = relationship("Student", back_populates="placement_profile")
