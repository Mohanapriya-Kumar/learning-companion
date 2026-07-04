import joblib

model = joblib.load("app/ml/placement_model.joblib")

role_skill_map = model["role_skill_map"]
roadmap = model["roadmap"]

def get_recommendation(role):
    role = role.lower()

    if role not in role_skill_map:
        return []

    result = []
    for skill, weight in role_skill_map[role]:
        result.append({
            "skill": skill,
            "importance": weight,
            "roadmap": roadmap.get(skill, ["Learn basics"])
        })

    return result