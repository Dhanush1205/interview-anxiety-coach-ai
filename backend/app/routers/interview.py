from datetime import datetime

from fastapi import APIRouter, HTTPException

from app.models.schemas import (
    AnswerRequest,
    AnswerResponse,
    ChatMessage,
    FinalFeedback,
    StartInterviewRequest,
    StartInterviewResponse,
)
from app.services.analysis import analyze_response
from app.services.gemma import gemma_service
from app.services.session_store import session_store

router = APIRouter(prefix="/interview", tags=["interview"])

MAX_QUESTIONS = 5


@router.post("/start", response_model=StartInterviewResponse)
async def start_interview(payload: StartInterviewRequest) -> StartInterviewResponse:
    session = session_store.create(payload.role, payload.student_name)
    question = await gemma_service.next_question(session.role, session.student_name, session.messages)
    session.messages.append(ChatMessage(role="assistant", content=question))
    return StartInterviewResponse(
        session_id=session.session_id,
        role=session.role,
        question=question,
        message="Mock interview started. Answer naturally; your coach will guide the next question.",
    )


@router.post("/answer", response_model=AnswerResponse)
async def submit_answer(payload: AnswerRequest) -> AnswerResponse:
    session = session_store.get(payload.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    if session.completed_at:
        raise HTTPException(status_code=400, detail="Interview session is already complete")

    analysis = analyze_response(payload.answer)
    session.messages.append(ChatMessage(role="user", content=payload.answer))
    session.analyses.append(analysis)

    answered_questions = len(session.analyses)
    is_complete = answered_questions >= MAX_QUESTIONS
    if is_complete:
        session.completed_at = datetime.utcnow()
        session.feedback_summary = "Interview complete. Final feedback is ready."
        return AnswerResponse(
            session_id=session.session_id,
            question="Interview complete. Review your personalized feedback.",
            analysis=analysis,
            is_complete=True,
        )

    question = await gemma_service.next_question(session.role, session.student_name, session.messages)
    session.messages.append(ChatMessage(role="assistant", content=question))
    return AnswerResponse(session_id=session.session_id, question=question, analysis=analysis, is_complete=False)


@router.get("/{session_id}/feedback", response_model=FinalFeedback)
async def get_feedback(session_id: str) -> FinalFeedback:
    session = session_store.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    if not session.analyses:
        raise HTTPException(status_code=400, detail="Answer at least one question before requesting feedback")

    data = await gemma_service.final_feedback(session.role, session.messages, session.analyses)
    confidence = round(sum(item.confidence_score for item in session.analyses) / len(session.analyses))
    communication = round(sum(item.communication_score for item in session.analyses) / len(session.analyses))
    summary = data.get("overall_summary", "Feedback generated successfully.")
    session.feedback_summary = summary
    if not session.completed_at:
        session.completed_at = datetime.utcnow()

    return FinalFeedback(
        session_id=session.session_id,
        role=session.role,
        confidence_score=confidence,
        communication_score=communication,
        strengths=[FeedbackItemOrDict(item) for item in data.get("strengths", [])],
        weaknesses=[FeedbackItemOrDict(item) for item in data.get("weaknesses", [])],
        communication_tips=data.get("communication_tips", []),
        better_answer_suggestions=data.get("better_answer_suggestions", []),
        overall_summary=summary,
        completed_at=session.completed_at,
    )


def FeedbackItemOrDict(item):
    if isinstance(item, dict):
        return item
    return {"title": "Feedback", "detail": str(item)}
