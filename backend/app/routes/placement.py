from pathlib import Path
import joblib
from fastapi import APIRouter, Query

router = APIRouter()

MODEL_PATH = Path(__file__).resolve().parent.parent / "ml" / "placement_model.joblib"
bundle = joblib.load(MODEL_PATH)

role_skill_map = bundle.get("role_skill_map", {})
roadmap = bundle.get("roadmap", {})


@router.get("/placement")
def get_placement(role: str = Query(...), company: str | None = Query(None)):
    role_key = role.strip().lower()

    if role_key not in role_skill_map:
        return []

    result = []
    for skill, weight in role_skill_map[role_key]:
        result.append(
            {
                "skill": skill,
                "importance": int(weight),
                "roadmap": roadmap.get(skill, ["Learn basics", "Practice interview questions"]),
            }
        )

    return result