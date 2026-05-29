from dataclasses import dataclass, field
from datetime import datetime
from uuid import uuid4

from app.models.schemas import AnalysisResult, ChatMessage, DashboardSession, InterviewRole


@dataclass
class InterviewSession:
    session_id: str
    role: InterviewRole
    student_name: str | None
    created_at: datetime = field(default_factory=datetime.utcnow)
    completed_at: datetime | None = None
    messages: list[ChatMessage] = field(default_factory=list)
    analyses: list[AnalysisResult] = field(default_factory=list)
    feedback_summary: str = ""

    @property
    def average_confidence(self) -> int:
        return _average([item.confidence_score for item in self.analyses])

    @property
    def average_communication(self) -> int:
        return _average([item.communication_score for item in self.analyses])


class SessionStore:
    def __init__(self) -> None:
        self._sessions: dict[str, InterviewSession] = {}

    def create(self, role: InterviewRole, student_name: str | None) -> InterviewSession:
        session = InterviewSession(session_id=str(uuid4()), role=role, student_name=student_name)
        self._sessions[session.session_id] = session
        return session

    def get(self, session_id: str) -> InterviewSession | None:
        return self._sessions.get(session_id)

    def all_dashboard_sessions(self) -> list[DashboardSession]:
        return [
            DashboardSession(
                session_id=session.session_id,
                role=session.role,
                created_at=session.created_at,
                completed_at=session.completed_at,
                confidence_score=session.average_confidence,
                communication_score=session.average_communication,
                feedback_summary=session.feedback_summary or "Interview in progress",
            )
            for session in sorted(self._sessions.values(), key=lambda item: item.created_at, reverse=True)
        ]


def _average(values: list[int]) -> int:
    return round(sum(values) / len(values)) if values else 0


session_store = SessionStore()
