from datetime import datetime
from enum import Enum
from pydantic import BaseModel, Field


class InterviewRole(str, Enum):
    software_engineer = "Software Engineer"
    data_analyst = "Data Analyst"
    ai_ml_intern = "AI/ML Intern"
    general_hr = "General HR Interview"


class ChatMessage(BaseModel):
    role: str = Field(pattern="^(system|assistant|user)$")
    content: str


class AnalysisResult(BaseModel):
    confidence_score: int = Field(ge=0, le=100)
    communication_score: int = Field(ge=0, le=100)
    hesitation_count: int
    hesitation_words: list[str]
    response_length: int
    clarity: str
    confidence_level: str


class StartInterviewRequest(BaseModel):
    role: InterviewRole
    student_name: str | None = None


class StartInterviewResponse(BaseModel):
    session_id: str
    role: InterviewRole
    question: str
    message: str


class AnswerRequest(BaseModel):
    session_id: str
    answer: str = Field(min_length=1)


class AnswerResponse(BaseModel):
    session_id: str
    question: str
    analysis: AnalysisResult
    is_complete: bool


class FeedbackItem(BaseModel):
    title: str
    detail: str


class FinalFeedback(BaseModel):
    session_id: str
    role: InterviewRole
    confidence_score: int
    communication_score: int
    strengths: list[FeedbackItem]
    weaknesses: list[FeedbackItem]
    communication_tips: list[str]
    better_answer_suggestions: list[str]
    overall_summary: str
    completed_at: datetime


class CalmRequest(BaseModel):
    anxiety_level: int = Field(ge=1, le=10)
    concern: str = Field(min_length=2)
    role: InterviewRole | None = None


class CalmResponse(BaseModel):
    motivation: str
    grounding_steps: list[str]
    confidence_advice: list[str]
    two_minute_plan: list[str]


class DashboardSession(BaseModel):
    session_id: str
    role: InterviewRole
    created_at: datetime
    completed_at: datetime | None
    confidence_score: int
    communication_score: int
    feedback_summary: str


class DashboardResponse(BaseModel):
    sessions: list[DashboardSession]
    average_confidence: int
    average_communication: int
    trend: list[int]
