from sqlalchemy import Column, Integer, String, Text
from database import Base


class Note(Base):
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    completed = Column(Integer, default=0)
class Timetable(Base):
    __tablename__ = "timetable"

    id = Column(Integer, primary_key=True, index=True)
    subject = Column(String(200), nullable=False)
    day = Column(String(50), nullable=False)
    time = Column(String(50), nullable=False)
    room = Column(String(100), nullable=False)
class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    subject = Column(String(200), nullable=False)
    date = Column(String(50), nullable=False)
    status = Column(String(20), nullable=False)