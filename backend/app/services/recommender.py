ROLE_RESOURCES = {
    "Software Engineer": [
        {"title": "NeetCode DSA Roadmap", "url": "https://neetcode.io/roadmap", "type": "Practice"},
        {"title": "CS50 - Algorithms", "url": "https://cs50.harvard.edu/", "type": "MOOC"},
        {"title": "Operating Systems Crash Course", "url": "https://www.youtube.com/results?search_query=operating+systems+playlist", "type": "YouTube"},
    ],
    "Data Analyst": [
        {"title": "Kaggle Micro-courses", "url": "https://www.kaggle.com/learn", "type": "Practice"},
        {"title": "SQLBolt", "url": "https://sqlbolt.com/", "type": "Practice"},
        {"title": "Google Data Analytics resources", "url": "https://www.coursera.org/professional-certificates/google-data-analytics", "type": "MOOC"},
    ],
    "ML Engineer": [
        {"title": "Andrew Ng Machine Learning Specialization", "url": "https://www.coursera.org/specializations/machine-learning-introduction", "type": "MOOC"},
        {"title": "Full Stack Deep Learning", "url": "https://fullstackdeeplearning.com/", "type": "MOOC"},
        {"title": "Hands-On ML notes", "url": "https://github.com/ageron/handson-ml3", "type": "Article"},
    ],
    "Backend Developer": [
        {"title": "System Design Primer", "url": "https://github.com/donnemartin/system-design-primer", "type": "Article"},
        {"title": "FastAPI Official Tutorial", "url": "https://fastapi.tiangolo.com/tutorial/", "type": "Article"},
        {"title": "Database Design playlist", "url": "https://www.youtube.com/results?search_query=database+design+playlist", "type": "YouTube"},
    ],
}

SUBJECT_RESOURCES = {
    "dsa": [
        {"title": "Striver A2Z DSA Sheet", "url": "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/", "type": "Practice"},
        {"title": "Abdul Bari Data Structures playlist", "url": "https://www.youtube.com/results?search_query=abdul+bari+data+structures", "type": "YouTube"},
    ],
    "os": [
        {"title": "Gate Smashers Operating System", "url": "https://www.youtube.com/results?search_query=gate+smashers+operating+system", "type": "YouTube"},
        {"title": "Operating Systems notes", "url": "https://www.geeksforgeeks.org/operating-systems/", "type": "Article"},
    ],
    "dbms": [
        {"title": "DBMS by Neso Academy", "url": "https://www.youtube.com/results?search_query=neso+academy+dbms", "type": "YouTube"},
        {"title": "SQL practice on LeetCode", "url": "https://leetcode.com/problemset/database/", "type": "Practice"},
    ],
    "cn": [
        {"title": "Computer Networks playlist", "url": "https://www.youtube.com/results?search_query=computer+networks+playlist", "type": "YouTube"},
        {"title": "Networking notes", "url": "https://www.geeksforgeeks.org/computer-network-tutorials/", "type": "Article"},
    ],
    "oop": [
        {"title": "OOP concepts overview", "url": "https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/", "type": "Article"},
        {"title": "Java OOP playlist", "url": "https://www.youtube.com/results?search_query=java+oop+playlist", "type": "YouTube"},
    ],
}


def recommend(query: str = "", top_k: int = 5, role: str | None = None):
    q = (query or "").lower()
    results = []
    if role and role in ROLE_RESOURCES:
        results.extend(ROLE_RESOURCES[role])
    for key, items in SUBJECT_RESOURCES.items():
        if key in q or any(term in q for term in ["data structure" if key == "dsa" else key]):
            results.extend(items)
    if not results:
        for items in SUBJECT_RESOURCES.values():
            results.extend(items[:1])
    # Deduplicate by title
    seen = set()
    dedup = []
    for idx, item in enumerate(results):
        if item["title"] not in seen:
            seen.add(item["title"])
            item = dict(item)
            item["score"] = round(max(0.35, 0.95 - idx * 0.08), 2)
            dedup.append(item)
    return dedup[:top_k]
