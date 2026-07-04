from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine
from .routes import students, topics, quiz, recommend, placement

app = FastAPI(title="Unified Academic & Skill Learning Companion")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_db_init():
    Base.metadata.create_all(bind=engine)


app.include_router(students.router)
app.include_router(topics.router)
app.include_router(quiz.router)
app.include_router(recommend.router)
app.include_router(placement.router)


@app.get("/")
def root():
    return {"message": "Unified Academic & Skill Learning Companion API is running"}