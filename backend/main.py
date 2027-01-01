
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import engine, Base, SessionLocal
import models
import os
from dotenv import load_dotenv
from google import genai
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=GEMINI_API_KEY)


app = FastAPI(title="StudentHub API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://student-lvgmdcvdx-acme-3ca2.vercel.app"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create database tables
Base.metadata.create_all(bind=engine)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Database Connection
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Create Note API
@app.post("/notes")
def create_note(
    title: str,
    content: str,
    db: Session = Depends(get_db)
):
    new_note = models.Note(
        title=title,
        content=content
    )

    db.add(new_note)
    db.commit()
    db.refresh(new_note)

    return {
        "message": "Note saved successfully!",
        "id": new_note.id,
        "title": new_note.title,
        "content": new_note.content
    }


# Get All Notes API
@app.get("/notes")
def get_notes(db: Session = Depends(get_db)):
    notes = db.query(models.Note).all()
    return notes



@app.delete("/notes/{note_id}")
def delete_note(note_id: int, db: Session = Depends(get_db)):
    note = db.query(models.Note).filter(
        models.Note.id == note_id
    ).first()

    if note is None:
        return {"message": "Note not found"}

    db.delete(note)
    db.commit()
    return {"message": "Note deleted successfully!"}
# Create Task API
@app.post("/tasks")
def create_task(title: str, db: Session = Depends(get_db)):
    new_task = models.Task(title=title)

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    return new_task


# Get All Tasks API
@app.get("/tasks")
def get_tasks(db: Session = Depends(get_db)):
    tasks = db.query(models.Task).all()
    return tasks


# Delete Task API
@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(
        models.Task.id == task_id
    ).first()

    if task is None:
        return {"message": "Task not found"}

    db.delete(task)
    db.commit()

    return {"message": "Task deleted successfully!"}
# POST /timetable
@app.post("/timetable")
def create_timetable(
    subject: str,
    day: str,
    time: str,
    room: str,
    db: Session = Depends(get_db)
):
    new_entry = models.Timetable(
        subject=subject,
        day=day,
        time=time,
        room=room
    )

    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)

    return new_entry


# GET /timetable
@app.get("/timetable")
def get_timetable(db: Session = Depends(get_db)):
    return db.query(models.Timetable).all()


# DELETE /timetable/{entry_id}
@app.delete("/timetable/{entry_id}")
def delete_timetable(entry_id: int, db: Session = Depends(get_db)):
    entry = db.query(models.Timetable).filter(
        models.Timetable.id == entry_id
    ).first()

    if entry is None:
        return {"message": "Timetable entry not found"}

    db.delete(entry)
    db.commit()

    return {"message": "Timetable entry deleted successfully!"}

# POST /attendance
@app.post("/attendance")
def create_attendance(
    subject: str,
    date: str,
    status: str,
    db: Session = Depends(get_db)
):
    new_record = models.Attendance(
        subject=subject,
        date=date,
        status=status
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


# GET /attendance
@app.get("/attendance")
def get_attendance(db: Session = Depends(get_db)):
    return db.query(models.Attendance).all()


# DELETE /attendance/{subject}
@app.delete("/attendance/{subject}")
def delete_attendance(subject: str, db: Session = Depends(get_db)):
    records = db.query(models.Attendance).filter(
        models.Attendance.subject == subject
    ).all()

    if not records:
        return {"message": "Attendance records not found"}

    for record in records:
        db.delete(record)

    db.commit()

    return {"message": "Attendance deleted successfully!"}






# Home API
@app.get("/")
def home():
    return {
        "message": "Welcome to StudentHub Backend!",
        "status": "Running"
    }
@app.post("/ai-assistant")
# AI QUIZ GENERATOR
@app.post("/generate-quiz")
def generate_quiz(topic: str, number: int = 5):

    if not GEMINI_API_KEY:
        return {"error": "Gemini API key missing"}

    if not topic.strip():
        return {"error": "Please enter a topic"}

    number = max(5, min(number, 10))

    try:
        prompt = f"""
        Create {number} multiple-choice questions about {topic}.

        Return ONLY valid JSON in this exact format:
        {{
          "questions": [
            {{
              "question": "Question text",
              "options": ["Option A", "Option B", "Option C", "Option D"],
              "answer": 0,
              "explanation": "Short explanation"
            }}
          ]
        }}

        The answer must be the zero-based index of the correct option.
        """

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        import json
        quiz_data = json.loads(response.text)

        return quiz_data

    except Exception as e:
        return {"error": str(e)}
def ai_assistant(prompt: str):
    if not GEMINI_API_KEY:
        return {"error": "Gemini API key missing"}

    try:
        response = client.models.generate_content(
           model="gemini-3.5-flash-lite",
            contents=prompt
        )

        return {"response": response.text}

    except Exception as e:
        return {"error": str(e)}