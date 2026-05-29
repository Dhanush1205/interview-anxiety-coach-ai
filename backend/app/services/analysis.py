import re
from app.models.schemas import AnalysisResult


HESITATION_PATTERNS = ["maybe", "i think", "probably", "not sure"]


def analyze_response(answer: str) -> AnalysisResult:
    normalized = answer.lower()
    words = re.findall(r"\b[\w']+\b", normalized)
    word_count = len(words)

    found: list[str] = []
    hesitation_count = 0
    for phrase in HESITATION_PATTERNS:
        matches = normalized.count(phrase)
        if matches:
            found.append(phrase)
            hesitation_count += matches

    length_score = min(35, max(5, int(word_count * 1.4)))
    hesitation_penalty = min(28, hesitation_count * 7)
    specificity_bonus = _specificity_bonus(normalized)

    confidence_score = _clamp(58 + length_score + specificity_bonus - hesitation_penalty)
    communication_score = _clamp(52 + length_score + _structure_bonus(answer) - hesitation_penalty // 2)

    clarity = "Clear" if communication_score >= 75 else "Developing" if communication_score >= 55 else "Needs structure"
    confidence_level = "High" if confidence_score >= 78 else "Moderate" if confidence_score >= 55 else "Low"

    return AnalysisResult(
        confidence_score=confidence_score,
        communication_score=communication_score,
        hesitation_count=hesitation_count,
        hesitation_words=found,
        response_length=word_count,
        clarity=clarity,
        confidence_level=confidence_level,
    )


def _specificity_bonus(text: str) -> int:
    markers = ["because", "for example", "result", "impact", "built", "improved", "learned", "measured"]
    return min(12, sum(3 for marker in markers if marker in text))


def _structure_bonus(answer: str) -> int:
    sentences = [sentence for sentence in re.split(r"[.!?]+", answer) if sentence.strip()]
    return min(15, len(sentences) * 4)


def _clamp(value: int) -> int:
    return max(0, min(100, value))
