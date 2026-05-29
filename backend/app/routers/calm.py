from fastapi import APIRouter

from app.models.schemas import CalmRequest, CalmResponse
from app.services.gemma import gemma_service

router = APIRouter(prefix="/calm", tags=["calm"])


@router.post("", response_model=CalmResponse)
async def calm_me_down(payload: CalmRequest) -> CalmResponse:
    return await gemma_service.calm_response(payload.anxiety_level, payload.concern, payload.role)
