from datetime import datetime, timezone


def score_topic(topic: dict) -> float:
    importance = float(topic.get("importance", 1)) * 18
    difficulty = float(topic.get("difficulty", 1)) * 8
    paper_weight = float(topic.get("weight_from_papers", 0)) * 20
    weakness = (100 - float(topic.get("quiz_accuracy", 0))) * 0.45
    low_confidence = (100 - float(topic.get("confidence", 0))) * 0.20
    low_study = max(0, 60 - float(topic.get("minutes_studied", 0))) * 0.30

    recency_bonus = 15
    last_studied = topic.get("last_studied_at")
    if last_studied:
        if isinstance(last_studied, str):
            try:
                last_studied = datetime.fromisoformat(last_studied)
            except Exception:
                last_studied = None
        if last_studied:
            if last_studied.tzinfo is None:
                last_studied = last_studied.replace(tzinfo=timezone.utc)
            days = max(0, (datetime.now(timezone.utc) - last_studied).days)
            recency_bonus = min(20, 3 + days * 1.2)
    return round(importance + difficulty + paper_weight + weakness + low_confidence + low_study + recency_bonus, 2)


def prioritize(rows: list[dict]) -> list[dict]:
    enriched = []
    for row in rows:
        item = dict(row)
        item["priority_score"] = score_topic(item)
        enriched.append(item)
    return sorted(enriched, key=lambda x: x["priority_score"], reverse=True)
