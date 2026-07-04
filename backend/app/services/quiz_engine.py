import re

QUESTION_BANK = {
    "stack": ("Which data structure follows LIFO?", ["Queue", "Stack", "Heap", "Tree"], "Stack"),
    "queue": ("Which data structure follows FIFO?", ["Queue", "Stack", "Graph", "Hash map"], "Queue"),
    "process": ("Which OS component manages process scheduling?", ["Compiler", "Scheduler", "Linker", "Loader"], "Scheduler"),
    "deadlock": ("Which condition is necessary for deadlock?", ["Preemption", "Mutual exclusion", "Segmentation", "Paging"], "Mutual exclusion"),
    "normalization": ("Normalization in DBMS is mainly used to reduce?", ["Latency", "Redundancy", "Indexes", "Queries"], "Redundancy"),
    "sql": ("Which SQL clause is used to filter grouped records?", ["WHERE", "ORDER BY", "HAVING", "JOIN"], "HAVING"),
    "tcp": ("TCP is primarily what type of protocol?", ["Connection-oriented", "Connectionless", "Broadcast-only", "Optical"], "Connection-oriented"),
    "inheritance": ("Which OOP concept enables reuse from an existing class?", ["Polymorphism", "Inheritance", "Abstraction", "Encapsulation"], "Inheritance"),
}


def _extract_topics(text: str):
    parts = re.split(r"[\n,;•\-]+", text or "")
    cleaned = []
    for part in parts:
        p = re.sub(r"\s+", " ", part).strip(" .:")
        if len(p) > 3:
            cleaned.append(p)
    return cleaned[:20]


def generate_quiz(topic: str, syllabus_text: str = "", n: int = 5, difficulty: str = "medium"):
    questions = []
    merged = f"{topic} {syllabus_text}".lower()
    for key, value in QUESTION_BANK.items():
        if key in merged:
            q, options, answer = value
            questions.append({"question": q, "options": options, "answer": answer, "topic": key, "difficulty": difficulty})
    if len(questions) < n:
        for extracted in _extract_topics(syllabus_text):
            questions.append(
                {
                    "question": f"How confident are you with the topic '{extracted}'?",
                    "options": ["Very strong", "Moderate", "Need revision", "Never studied"],
                    "answer": "Need revision",
                    "topic": extracted,
                    "difficulty": difficulty,
                }
            )
            if len(questions) >= n:
                break
    if not questions:
        questions = [
            {
                "question": f"How well do you know {topic}?",
                "options": ["Very strong", "Moderate", "Need revision", "Never studied"],
                "answer": "Need revision",
                "topic": topic,
                "difficulty": difficulty,
            }
        ]
    return questions[:n]
