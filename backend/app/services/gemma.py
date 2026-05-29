import json
from typing import Any

import httpx

from app.core.config import get_settings
from app.models.schemas import AnalysisResult, CalmResponse, ChatMessage, FeedbackItem, InterviewRole
from app.prompts.gemma_prompts import CALM_PROMPT, FEEDBACK_PROMPT, INTERVIEW_SYSTEM_PROMPT, QUESTION_PROMPT


class GemmaService:
    def __init__(self) -> None:
        self.settings = get_settings()

    async def next_question(
        self,
        role: InterviewRole,
        student_name: str | None,
        messages: list[ChatMessage],
    ) -> str:
        asked = [message.content for message in messages if message.role == "assistant"]
        latest_answer = next((message.content for message in reversed(messages) if message.role == "user"), "")
        prompt = QUESTION_PROMPT.format(
            role=role.value,
            student_name=student_name or "Student",
            asked_questions=asked,
            latest_answer=latest_answer or "No answer yet.",
        )
        if self._should_use_remote():
            return await self._chat_text(prompt)
        return self._demo_question(role, len(asked), latest_answer)

    async def final_feedback(
        self,
        role: InterviewRole,
        messages: list[ChatMessage],
        analyses: list[AnalysisResult],
    ) -> dict[str, Any]:
        conversation = "\n".join(f"{message.role}: {message.content}" for message in messages)
        prompt = FEEDBACK_PROMPT.format(
            role=role.value,
            conversation=conversation,
            analysis=[analysis.model_dump() for analysis in analyses],
        )
        if self._should_use_remote():
            return await self._chat_json(prompt)
        avg_confidence = round(sum(item.confidence_score for item in analyses) / len(analyses)) if analyses else 0
        return {
            "strengths": [
                {"title": "Relevant examples", "detail": "You connected answers to practical experiences and showed readiness to learn."},
                {"title": "Steady progress", "detail": f"Your average confidence score reached {avg_confidence}, giving you a clear baseline to improve."},
            ],
            "weaknesses": [
                {"title": "Answer structure", "detail": "Some responses can become stronger with a Situation, Action, Result flow."},
                {"title": "Confidence language", "detail": "Reduce softeners such as maybe, probably, and not sure when you know the answer."},
            ],
            "communication_tips": [
                "Open with a direct answer before adding detail.",
                "Use one concrete example with a measurable result.",
                "Pause for one breath instead of filling silence with hesitation words.",
            ],
            "better_answer_suggestions": [
                "I handled this by first clarifying the goal, then choosing the simplest solution, and finally measuring the result.",
                "A challenge I faced was unfamiliar tooling, so I broke it into small tasks, asked focused questions, and delivered a working outcome.",
            ],
            "overall_summary": "You are building a strong interview foundation. Keep practicing concise, example-driven answers and replace uncertainty phrases with clear ownership.",
        }

    async def calm_response(self, anxiety_level: int, concern: str, role: InterviewRole | None) -> CalmResponse:
        prompt = CALM_PROMPT.format(
            anxiety_level=anxiety_level,
            concern=concern,
            role=role.value if role else "General interview",
        )
        if self._should_use_remote():
            data = await self._chat_json(prompt)
        else:
            data = {
                "motivation": "You do not need to be perfect. Your goal is to be clear, curious, and honest. One calm answer at a time is enough.",
                "grounding_steps": [
                    "Inhale for four counts, hold for two, exhale for six.",
                    "Relax your jaw and lower your shoulders.",
                    "Name one skill, one project, and one reason you are ready.",
                ],
                "confidence_advice": [
                    "Treat the interviewer as a collaborator, not a judge.",
                    "Use short pauses to think. Pauses sound more confident than rushed filler.",
                    "Start answers with the conclusion, then give one example.",
                ],
                "two_minute_plan": [
                    "0:00-0:30 breathe slowly and sit upright.",
                    "0:30-1:00 review your top project and strongest result.",
                    "1:00-1:30 prepare your opening introduction.",
                    "1:30-2:00 smile, sip water, and choose one confident sentence.",
                ],
            }
        return CalmResponse(**data)

    def _should_use_remote(self) -> bool:
        return bool(self.settings.gemma_api_key and self.settings.gemma_base_url and not self.settings.use_demo_ai)

    async def _chat_text(self, prompt: str) -> str:
        data = await self._chat_completion(prompt)
        return data["choices"][0]["message"]["content"].strip()

    async def _chat_json(self, prompt: str) -> dict[str, Any]:
        text = await self._chat_text(prompt)
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            start = text.find("{")
            end = text.rfind("}") + 1
            return json.loads(text[start:end])

    async def _chat_completion(self, prompt: str) -> dict[str, Any]:
        headers = {"Authorization": f"Bearer {self.settings.gemma_api_key}"}
        payload = {
            "model": self.settings.gemma_model,
            "messages": [
                {"role": "system", "content": INTERVIEW_SYSTEM_PROMPT},
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.7,
        }
        async with httpx.AsyncClient(timeout=self.settings.gemma_timeout_seconds) as client:
            response = await client.post(f"{self.settings.gemma_base_url.rstrip('/')}/chat/completions", headers=headers, json=payload)
            response.raise_for_status()
            return response.json()

    def _demo_question(self, role: InterviewRole, question_count: int, latest_answer: str) -> str:
        first_questions = {
            InterviewRole.software_engineer: "Tell me about one software project. What did you build?",
            InterviewRole.data_analyst: "Tell me about one data project. What data did you use?",
            InterviewRole.ai_ml_intern: "Tell me about one AI or ML project. What did you try?",
            InterviewRole.general_hr: "Tell me about yourself in 3 or 4 simple lines.",
        }
        followups = [
            "What problem were you trying to solve?",
            "What action did you personally take?",
            "What was the result or outcome?",
            "What did you learn from it?",
        ]
        if question_count == 0:
            return first_questions[role]
        if latest_answer and len(latest_answer.split()) < 10:
            short_followups = [
                "No issue. Just answer this small part: what project or situation are you talking about?",
                "Good. Now one simple line: what did you do?",
                "Nice. What changed after your action?",
                "Last step: what did you learn?",
            ]
            return short_followups[min(question_count - 1, len(short_followups) - 1)]
        return followups[min(question_count - 1, len(followups) - 1)]


gemma_service = GemmaService()
