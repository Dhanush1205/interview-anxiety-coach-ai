from fastapi import APIRouter

from app.models.schemas import DashboardResponse
from app.services.session_store import session_store

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardResponse)
async def dashboard() -> DashboardResponse:
    sessions = session_store.all_dashboard_sessions()
    confidence_values = [session.confidence_score for session in sessions if session.confidence_score]
    communication_values = [session.communication_score for session in sessions if session.communication_score]
    return DashboardResponse(
        sessions=sessions,
        average_confidence=_average(confidence_values),
        average_communication=_average(communication_values),
        trend=list(reversed(confidence_values[-8:])),
    )


def _average(values: list[int]) -> int:
    return round(sum(values) / len(values)) if values else 0
