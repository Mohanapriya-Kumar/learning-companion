import { useEffect, useMemo, useRef, useState } from "react";
import client from "../api/client";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import StatCard from "../components/StatCard";
import TopicTable from "../components/TopicTable";
import ResourceCard from "../components/ResourceCard";
import QuizCard from "../components/QuizCard";

const emptySubject = {
  name: "",
  syllabus_text: "",
  previous_paper_text: "",
  preparation_type: "full",
  preparation_scope: "",
  target_minutes_per_day: 60,
};

// ── Static placement data ──────────────────────────────────────────────────
const DEFAULT_PLACEMENT_DATA = {
  "Software Engineer": [
    {
      skill: "Data Structures & Algorithms",
      importance: 0.95,
      roadmap: [
        "Master arrays, linked lists, stacks, queues",
        "Learn trees, graphs, heaps, tries",
        "Practice sorting & searching algorithms",
        "Solve 100+ LeetCode problems (easy → hard)",
      ],
    },
    {
      skill: "System Design",
      importance: 0.85,
      roadmap: [
        "Understand scalability, load balancing, caching",
        "Study databases: SQL vs NoSQL trade-offs",
        "Learn microservices vs monolith architecture",
        "Practice designing systems like URL shortener, chat app",
      ],
    },
    {
      skill: "Object-Oriented Programming",
      importance: 0.8,
      roadmap: [
        "Master the 4 pillars: encapsulation, inheritance, polymorphism, abstraction",
        "Learn SOLID principles",
        "Study common design patterns (Singleton, Factory, Observer)",
        "Practice low-level design problems",
      ],
    },
    {
      skill: "Operating Systems",
      importance: 0.7,
      roadmap: [
        "Understand processes, threads, and scheduling",
        "Learn memory management and virtual memory",
        "Study deadlocks, semaphores, and synchronization",
        "Practice OS interview questions",
      ],
    },
    {
      skill: "Computer Networks",
      importance: 0.65,
      roadmap: [
        "Learn TCP/IP, HTTP/HTTPS, DNS fundamentals",
        "Understand OSI model layers",
        "Study REST APIs and WebSockets",
        "Learn about CDN, load balancers, proxies",
      ],
    },
    {
      skill: "DBMS & SQL",
      importance: 0.75,
      roadmap: [
        "Master SQL: joins, aggregations, subqueries",
        "Learn normalization and indexing",
        "Understand ACID properties and transactions",
        "Practice query optimization",
      ],
    },
  ],
  "Data Analyst": [
    {
      skill: "SQL & Database Querying",
      importance: 0.95,
      roadmap: [
        "Master SELECT, JOIN, GROUP BY, HAVING, subqueries",
        "Learn window functions (ROW_NUMBER, RANK, LAG, LEAD)",
        "Practice writing complex analytical queries",
        "Learn query optimization and execution plans",
      ],
    },
    {
      skill: "Python for Data Analysis",
      importance: 0.9,
      roadmap: [
        "Learn pandas for data manipulation and cleaning",
        "Use NumPy for numerical computation",
        "Master data visualization with matplotlib & seaborn",
        "Practice real-world EDA (Exploratory Data Analysis)",
      ],
    },
    {
      skill: "Statistics & Probability",
      importance: 0.85,
      roadmap: [
        "Understand descriptive stats: mean, median, variance, std dev",
        "Learn probability distributions (normal, binomial, Poisson)",
        "Study hypothesis testing, p-values, confidence intervals",
        "Practice A/B testing concepts",
      ],
    },
    {
      skill: "Data Visualization",
      importance: 0.8,
      roadmap: [
        "Learn Tableau or Power BI basics",
        "Build dashboards and interactive reports",
        "Understand chart selection principles",
        "Practice storytelling with data",
      ],
    },
    {
      skill: "Excel & Spreadsheets",
      importance: 0.7,
      roadmap: [
        "Master pivot tables and VLOOKUP / XLOOKUP",
        "Learn advanced formulas and conditional formatting",
        "Automate tasks with basic macros",
        "Build summary dashboards in Excel",
      ],
    },
  ],
  "ML Engineer": [
    {
      skill: "Machine Learning Fundamentals",
      importance: 0.95,
      roadmap: [
        "Understand supervised, unsupervised, reinforcement learning",
        "Master regression, classification, clustering algorithms",
        "Learn model evaluation: accuracy, precision, recall, F1, AUC",
        "Study bias-variance trade-off and regularization",
      ],
    },
    {
      skill: "Deep Learning & Neural Networks",
      importance: 0.9,
      roadmap: [
        "Learn feedforward networks, backpropagation, activation functions",
        "Study CNNs for image tasks, RNNs/LSTMs for sequences",
        "Explore Transformers and attention mechanisms",
        "Build projects using PyTorch or TensorFlow",
      ],
    },
    {
      skill: "Python & ML Libraries",
      importance: 0.92,
      roadmap: [
        "Master scikit-learn for classical ML pipelines",
        "Learn pandas and NumPy for data preparation",
        "Use PyTorch or TensorFlow for deep learning",
        "Explore HuggingFace for NLP tasks",
      ],
    },
    {
      skill: "MLOps & Model Deployment",
      importance: 0.75,
      roadmap: [
        "Learn to export and serve models (Flask, FastAPI)",
        "Understand model versioning with MLflow or DVC",
        "Study Docker and containerization basics",
        "Deploy models to cloud (AWS SageMaker, GCP Vertex AI)",
      ],
    },
    {
      skill: "Mathematics for ML",
      importance: 0.85,
      roadmap: [
        "Linear algebra: vectors, matrices, eigenvectors",
        "Calculus: gradients, chain rule for backprop",
        "Probability & statistics for model reasoning",
        "Practice implementing algorithms from scratch",
      ],
    },
  ],
  "Backend Developer": [
    {
      skill: "REST API Design",
      importance: 0.95,
      roadmap: [
        "Understand HTTP methods, status codes, headers",
        "Design clean RESTful endpoints and resource naming",
        "Learn authentication: JWT, OAuth2, API keys",
        "Practice building APIs with FastAPI, Express, or Django",
      ],
    },
    {
      skill: "Databases",
      importance: 0.9,
      roadmap: [
        "Master SQL: PostgreSQL or MySQL",
        "Learn ORMs (SQLAlchemy, Prisma, Sequelize)",
        "Understand indexing, query optimization, migrations",
        "Study NoSQL options: Redis, MongoDB use cases",
      ],
    },
    {
      skill: "System Design",
      importance: 0.85,
      roadmap: [
        "Learn about caching strategies (Redis, CDN)",
        "Understand message queues (RabbitMQ, Kafka)",
        "Study microservices vs monolith trade-offs",
        "Practice designing scalable backend systems",
      ],
    },
    {
      skill: "DevOps Basics",
      importance: 0.7,
      roadmap: [
        "Learn Docker and containerization",
        "Understand CI/CD pipelines (GitHub Actions, Jenkins)",
        "Study basic Linux commands and shell scripting",
        "Learn cloud deployment (AWS EC2, GCP, Heroku)",
      ],
    },
    {
      skill: "Data Structures & Algorithms",
      importance: 0.75,
      roadmap: [
        "Focus on arrays, hash maps, trees, graphs",
        "Practice problem solving on LeetCode (medium level)",
        "Learn time and space complexity analysis",
        "Study common patterns: sliding window, two pointers, BFS/DFS",
      ],
    },
  ],
};

const importanceColor = (score) => {
  if (score >= 0.8) return "bg-red-100 text-red-700";
  if (score >= 0.5) return "bg-yellow-100 text-yellow-700";
  return "bg-green-100 text-green-700";
};

const importanceLabel = (score) => {
  if (score >= 0.8) return "Critical";
  if (score >= 0.5) return "Important";
  return "Good to know";
};

export default function Dashboard({ user, refreshUser, onLogout }) {
  const [active, setActive] = useState("overview");
  const [dashboard, setDashboard] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [priorities, setPriorities] = useState([]);
  const [quiz, setQuiz] = useState([]);
  const [resources, setResources] = useState([]);
  const [modeForm, setModeForm] = useState({
    mode: "exams",
    year_of_study: "",
    semester: "",
    daily_study_goal_minutes: 60,
  });
  const [subjectForm, setSubjectForm] = useState(emptySubject);
  const [toast, setToast] = useState("");
  const [timerSeconds, setTimerSeconds] = useState(1500);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  // ── Placement state ──
  const [placementData, setPlacementData] = useState(DEFAULT_PLACEMENT_DATA);
  const [placementRole, setPlacementRole] = useState("Software Engineer");
  const [showAddRole, setShowAddRole] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleSkills, setNewRoleSkills] = useState([
    { skill: "", importance: 0.8, roadmap: [""] },
  ]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const loadAll = async () => {
    try {
      const [db, subs] = await Promise.all([
        client.get("/dashboard"),
        client.get("/subjects"),
      ]);
      setDashboard(db.data);
      setSubjects(subs.data || []);
      if (!selectedSubjectId && subs.data?.length) {
        setSelectedSubjectId(subs.data[0].id);
      }
    } catch (err) {
      notify(err?.response?.data?.detail || "Could not load dashboard");
    }
  };

  const loadSubjectDetails = async (subjectId) => {
    if (!subjectId) return;
    try {
      const [pri, qz] = await Promise.all([
        client.get(`/subjects/${subjectId}/priorities`),
        client.get(`/quiz/${subjectId}`),
      ]);
      setPriorities(pri.data || []);
      setQuiz(qz.data || []);
      const subject = subjects.find((s) => s.id === Number(subjectId));
      if (subject) {
        const rec = await client.get("/recommend", {
          params: {
            query: `${subject.name} ${(subject.syllabus_text || "").slice(0, 120)}`,
          },
        });
        setResources(rec.data || []);
      } else {
        setResources([]);
      }
    } catch (err) {
      notify(err?.response?.data?.detail || "Could not load subject details");
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedSubjectId) loadSubjectDetails(selectedSubjectId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSubjectId, subjects.length]);

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [running]);

  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === Number(selectedSubjectId)),
    [subjects, selectedSubjectId]
  );

  const saveMode = async () => {
    try {
      await client.post("/auth/mode", modeForm);
      await refreshUser();
      notify("Mode saved");
    } catch (err) {
      notify(err?.response?.data?.detail || "Could not save mode");
    }
  };

  const addSubject = async (e) => {
    e.preventDefault();
    try {
      await client.post("/subjects", subjectForm);
      setSubjectForm(emptySubject);
      await loadAll();
      notify("Subject added with syllabus and topic extraction");
      setActive("subjects");
    } catch (err) {
      notify(err?.response?.data?.detail || "Could not add subject");
    }
  };

  const submitQuiz = async ({ score, totalQuestions, wrongTopics }) => {
    try {
      await client.post("/quiz/submit", {
        subject_id: Number(selectedSubjectId),
        topic: selectedSubject?.name || "General",
        score,
        total_questions: totalQuestions,
        wrong_topics: wrongTopics,
        difficulty_level: score >= 80 ? "hard" : score >= 50 ? "medium" : "easy",
      });
      notify(`Quiz saved. Score: ${score}%`);
      await loadAll();
      await loadSubjectDetails(selectedSubjectId);
      setActive("overview");
    } catch (err) {
      notify(err?.response?.data?.detail || "Could not save quiz result");
    }
  };

  const saveStudySession = async () => {
    try {
      const plannedMinutes = Number(selectedSubject?.target_minutes_per_day || 25);
      const completedMinutes = Math.round((plannedMinutes * 60 - timerSeconds) / 60);
      await client.post("/study-session", {
        subject_id: selectedSubjectId ? Number(selectedSubjectId) : null,
        topic: priorities?.[0]?.name || null,
        planned_minutes: plannedMinutes,
        completed_minutes: Math.max(0, completedMinutes),
        completed: true,
      });
      notify("Study session logged");
      setTimerSeconds(plannedMinutes * 60);
      setRunning(false);
      await loadAll();
      if (selectedSubjectId) await loadSubjectDetails(selectedSubjectId);
    } catch (err) {
      notify(err?.response?.data?.detail || "Could not save study session");
    }
  };

  // ── Add custom role helpers ──
  const updateNewSkill = (idx, field, value) => {
    setNewRoleSkills((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    );
  };

  const updateNewSkillRoadmapStep = (skillIdx, stepIdx, value) => {
    setNewRoleSkills((prev) =>
      prev.map((s, i) =>
        i === skillIdx
          ? { ...s, roadmap: s.roadmap.map((r, j) => (j === stepIdx ? value : r)) }
          : s
      )
    );
  };

  const addRoadmapStep = (skillIdx) => {
    setNewRoleSkills((prev) =>
      prev.map((s, i) =>
        i === skillIdx ? { ...s, roadmap: [...s.roadmap, ""] } : s
      )
    );
  };

  const removeRoadmapStep = (skillIdx, stepIdx) => {
    setNewRoleSkills((prev) =>
      prev.map((s, i) =>
        i === skillIdx
          ? { ...s, roadmap: s.roadmap.filter((_, j) => j !== stepIdx) }
          : s
      )
    );
  };

  const addSkillRow = () => {
    setNewRoleSkills((prev) => [
      ...prev,
      { skill: "", importance: 0.8, roadmap: [""] },
    ]);
  };

  const removeSkillRow = (idx) => {
    setNewRoleSkills((prev) => prev.filter((_, i) => i !== idx));
  };

  const saveNewRole = () => {
    const name = newRoleName.trim();
    if (!name) return notify("Please enter a role name");
    if (placementData[name]) return notify("Role already exists");
    const validSkills = newRoleSkills.filter((s) => s.skill.trim());
    if (!validSkills.length) return notify("Add at least one skill");
    setPlacementData((prev) => ({
      ...prev,
      [name]: validSkills.map((s) => ({
        ...s,
        importance: Number(s.importance),
        roadmap: s.roadmap.filter((r) => r.trim()),
      })),
    }));
    setPlacementRole(name);
    setNewRoleName("");
    setNewRoleSkills([{ skill: "", importance: 0.8, roadmap: [""] }]);
    setShowAddRole(false);
    notify(`Role "${name}" added!`);
  };

  const formatTime = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const currentSkills = placementData[placementRole] || [];

  if (!user?.current_mode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 p-8 flex flex-col justify-between items-center">
        <div className="max-w-5xl w-full bg-white rounded-3xl border p-8">
          <Topbar
            title="Choose your motive first"
            subtitle="No subject priorities or resources are shown until the student chooses exams or placements."
            user={user}
            onLogout={onLogout}
          />

          {toast && (
            <div className="mb-4 p-3 rounded-xl bg-indigo-50 text-indigo-700">{toast}</div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            <div
              className={`border rounded-2xl p-6 cursor-pointer ${
                modeForm.mode === "exams" ? "border-indigo-600 bg-indigo-50" : ""
              }`}
              onClick={() => setModeForm({ ...modeForm, mode: "exams" })}
            >
              <div className="text-xl font-semibold">Exams / Academics</div>
              <div className="text-sm text-gray-600 mt-2">
                Collect semester subjects, syllabus, previous papers, internal exam scope,
                weak areas, and daily study sessions.
              </div>
            </div>
            <div
              className={`border rounded-2xl p-6 cursor-pointer ${
                modeForm.mode === "placements" ? "border-indigo-600 bg-indigo-50" : ""
              }`}
              onClick={() => setModeForm({ ...modeForm, mode: "placements" })}
            >
              <div className="text-xl font-semibold">Placements</div>
              <div className="text-sm text-gray-600 mt-2">
                Target roles, interview practice, DSA/OS/DBMS/CN/OOP relevance, and
                role-based resources.
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <input
              className="border rounded-xl p-3"
              placeholder="Year of study"
              value={modeForm.year_of_study}
              onChange={(e) => setModeForm({ ...modeForm, year_of_study: e.target.value })}
            />
            <input
              className="border rounded-xl p-3"
              placeholder="Semester"
              value={modeForm.semester}
              onChange={(e) => setModeForm({ ...modeForm, semester: e.target.value })}
            />
            <input
              className="border rounded-xl p-3"
              type="number"
              placeholder="Daily study goal minutes"
              value={modeForm.daily_study_goal_minutes}
              onChange={(e) =>
                setModeForm({ ...modeForm, daily_study_goal_minutes: Number(e.target.value) })
              }
            />
          </div>

          <button
            onClick={saveMode}
            className="mt-6 px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold"
          >
            Continue
          </button>
        </div>

        <footer className="mt-8 text-center">
          <p className="text-sm text-gray-500 font-medium">
            Developed with <span className="text-red-500 animate-pulse inline-block">❤️</span> by{" "}
            <span className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors">
              Mohanapriya Kumar
            </span>
          </p>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex">
      <Sidebar active={active} onNavigate={setActive} user={user} />

      <div className="flex-1 p-8">
        <Topbar
          title="Dynamic student dashboard"
          subtitle="Built around the student profile, syllabus, previous papers, quizzes, and study sessions."
          user={user}
          onLogout={onLogout}
        />

        {toast && (
          <div className="mb-4 p-3 rounded-xl bg-white border text-sm text-gray-700">
            {toast}
          </div>
        )}

        <div className="grid md:grid-cols-5 gap-4 mb-6">
          <StatCard title="Subjects" value={dashboard?.stats?.subjects_count || 0} />
          <StatCard title="Quiz Accuracy" value={`${dashboard?.stats?.quiz_accuracy || 0}%`} />
          <StatCard title="Readiness" value={`${dashboard?.stats?.readiness_score || 0}%`} />
          <StatCard
            title="Today"
            value={`${dashboard?.stats?.study_minutes_today || 0} min`}
            hint={`Goal ${dashboard?.stats?.daily_goal || 0} min`}
          />
          <StatCard
            title="Total Study"
            value={`${dashboard?.stats?.total_study_minutes || 0} min`}
          />
        </div>

        {active === "overview" && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl border p-5">
                <div className="font-semibold text-gray-900">Current mode summary</div>
                <div className="text-sm text-gray-600 mt-2">
                  Student: {dashboard?.student?.name} | Mode:{" "}
                  {dashboard?.student?.current_mode} | Year:{" "}
                  {dashboard?.student?.year_of_study || "-"} | Semester:{" "}
                  {dashboard?.student?.semester || "-"}
                </div>
              </div>

              <div className="bg-white rounded-2xl border p-5">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <div className="font-semibold text-gray-900">Choose subject</div>
                    <div className="text-xs text-gray-500">Priorities change per subject.</div>
                  </div>
                  <select
                    className="border rounded-xl p-3 min-w-64"
                    value={selectedSubjectId || ""}
                    onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
                  >
                    <option value="">Select subject</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <TopicTable rows={priorities} />
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl border p-5">
                <div className="font-semibold text-gray-900">Weak areas</div>
                <div className="mt-3 space-y-3">
                  {(dashboard?.weak_topics || []).map((w, i) => (
                    <div key={i} className="rounded-xl bg-gray-50 p-3">
                      <div className="font-medium">{w.topic}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        Accuracy {w.accuracy || 0}% • Confidence {Math.round(w.confidence || 0)}%
                      </div>
                    </div>
                  ))}
                  {!dashboard?.weak_topics?.length && (
                    <div className="text-sm text-gray-500">Take a quiz to detect weak areas.</div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border p-5">
                <div className="font-semibold text-gray-900">Recommended resources</div>
                <div className="mt-4 space-y-3">
                  {resources.map((r) => (
                    <ResourceCard key={r.title} {...r} />
                  ))}
                  {!resources.length && (
                    <div className="text-sm text-gray-500">
                      Add a subject to get syllabus-linked resources.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {active === "subjects" && (
          <div className="grid lg:grid-cols-2 gap-6">
            <form onSubmit={addSubject} className="bg-white rounded-2xl border p-5 space-y-4">
              <div className="font-semibold text-gray-900">Add subject for exam preparation</div>
              <input
                className="w-full border rounded-xl p-3"
                placeholder="Subject name (e.g. Operating Systems)"
                value={subjectForm.name}
                onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                required
              />
              <textarea
                className="w-full border rounded-xl p-3 min-h-40"
                placeholder="Paste syllabus text here. Example: Module 1 - Process Management, Threads..."
                value={subjectForm.syllabus_text}
                onChange={(e) => setSubjectForm({ ...subjectForm, syllabus_text: e.target.value })}
                required
              />
              <textarea
                className="w-full border rounded-xl p-3 min-h-32"
                placeholder="Optional previous year paper text"
                value={subjectForm.previous_paper_text}
                onChange={(e) =>
                  setSubjectForm({ ...subjectForm, previous_paper_text: e.target.value })
                }
              />
              <div className="grid md:grid-cols-3 gap-3">
                <select
                  className="border rounded-xl p-3"
                  value={subjectForm.preparation_type}
                  onChange={(e) =>
                    setSubjectForm({ ...subjectForm, preparation_type: e.target.value })
                  }
                >
                  <option value="full">Full syllabus</option>
                  <option value="partial">Partial / IA scope</option>
                </select>
                <input
                  className="border rounded-xl p-3"
                  placeholder="Scope, e.g. Modules 1 to 3"
                  value={subjectForm.preparation_scope}
                  onChange={(e) =>
                    setSubjectForm({ ...subjectForm, preparation_scope: e.target.value })
                  }
                />
                <input
                  className="border rounded-xl p-3"
                  type="number"
                  placeholder="Target minutes/day"
                  value={subjectForm.target_minutes_per_day}
                  onChange={(e) =>
                    setSubjectForm({
                      ...subjectForm,
                      target_minutes_per_day: Number(e.target.value),
                    })
                  }
                />
              </div>
              <button className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold">
                Save subject
              </button>
            </form>

            <div className="bg-white rounded-2xl border p-5">
              <div className="font-semibold text-gray-900">Saved subjects</div>
              <div className="mt-4 space-y-3">
                {subjects.map((s) => (
                  <div key={s.id} className="rounded-2xl border p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="font-medium text-gray-900">{s.name}</div>
                        <div className="text-sm text-gray-500 mt-1">
                          {s.preparation_type === "partial" ? s.preparation_scope : "Full syllabus"}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700"
                        onClick={() => {
                          setSelectedSubjectId(s.id);
                          setActive("overview");
                        }}
                      >
                        Open
                      </button>
                    </div>
                  </div>
                ))}
                {!subjects.length && (
                  <div className="text-sm text-gray-500">No subjects added yet.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {active === "syllabus" && (
          <div className="bg-white rounded-2xl border p-5">
            <div className="font-semibold text-gray-900">Syllabus sidebar view</div>
            <div className="text-sm text-gray-500 mt-1">
              Students can revisit stored syllabus and preparation scope any time.
            </div>
            <div className="mt-6 space-y-4">
              {subjects.map((s) => (
                <div key={s.id} className="border rounded-2xl p-4">
                  <div className="font-semibold text-gray-900">{s.name}</div>
                  <div className="text-sm text-gray-500 mt-1">
                    Preparation:{" "}
                    {s.preparation_type === "partial" ? s.preparation_scope : "Full syllabus"}
                  </div>
                  <div className="mt-3 whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 rounded-xl p-4">
                    {s.syllabus_text}
                  </div>
                  {s.previous_paper_text ? (
                    <div className="mt-3 whitespace-pre-wrap text-sm text-gray-700 bg-amber-50 rounded-xl p-4">
                      Previous paper text: {s.previous_paper_text}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        )}

        {active === "quiz" && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white rounded-2xl border p-5">
              <div className="font-semibold text-gray-900">Select subject</div>
              <select
                className="mt-4 w-full border rounded-xl p-3"
                value={selectedSubjectId || ""}
                onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
              >
                <option value="">Select subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <div className="mt-4 text-sm text-gray-500">
                Quiz difficulty automatically adapts after submission based on score.
              </div>
            </div>
            <div className="lg:col-span-2">
              <QuizCard quiz={quiz} onSubmit={submitQuiz} />
            </div>
          </div>
        )}

        {active === "study" && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border p-5">
              <div className="font-semibold text-gray-900">Study timer</div>
              <div className="text-sm text-gray-500 mt-1">
                Set a subject, start the session, then log it when done.
              </div>
              <select
                className="mt-4 w-full border rounded-xl p-3"
                value={selectedSubjectId || ""}
                onChange={(e) => {
                  const newId = Number(e.target.value);
                  setSelectedSubjectId(newId);
                  const s = subjects.find((x) => x.id === newId);
                  setTimerSeconds((s?.target_minutes_per_day || 25) * 60);
                }}
              >
                <option value="">Select subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <div className="text-6xl font-bold text-center mt-8 text-indigo-700">
                {formatTime(timerSeconds)}
              </div>
              <div className="flex gap-3 mt-8">
                <button
                  type="button"
                  className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-semibold"
                  onClick={() => setRunning(true)}
                >
                  Start
                </button>
                <button
                  type="button"
                  className="flex-1 py-3 rounded-xl bg-gray-200 font-semibold"
                  onClick={() => setRunning(false)}
                >
                  Pause
                </button>
                <button
                  type="button"
                  className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold"
                  onClick={saveStudySession}
                >
                  Done + Save
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border p-5">
              <div className="font-semibold text-gray-900">Today's target</div>
              <div className="mt-4 text-gray-700">
                Daily goal: {dashboard?.stats?.daily_goal || 0} minutes
              </div>
              <div className="mt-2 text-gray-700">
                Studied today: {dashboard?.stats?.study_minutes_today || 0} minutes
              </div>
              <div className="mt-4 h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-3 bg-indigo-600"
                  style={{
                    width: `${Math.min(
                      100,
                      ((dashboard?.stats?.study_minutes_today || 0) /
                        Math.max(1, dashboard?.stats?.daily_goal || 1)) *
                        100
                    )}%`,
                  }}
                />
              </div>
              <div className="mt-6 text-sm text-gray-600">
                Suggested focus now:{" "}
                {priorities?.[0]?.name || "Take a quiz to identify focus topic."}
              </div>
            </div>
          </div>
        )}

        {/* ── PLACEMENTS ── */}
        {active === "placements" && (
          <div className="space-y-6">

            {/* Role selector */}
            <div className="bg-white rounded-2xl border p-5">
              <div className="font-semibold text-gray-900 text-lg">Select your target role</div>
              <p className="text-sm text-gray-500 mt-1">
                Click a role to instantly see required skills and learning roadmap.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {Object.keys(placementData).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setPlacementRole(r)}
                    className={`px-5 py-2.5 rounded-xl font-medium text-sm border transition-all ${
                      placementRole === r
                        ? "bg-indigo-600 text-white border-indigo-600 shadow"
                        : "bg-white text-gray-700 border-gray-200 hover:border-indigo-400 hover:text-indigo-600"
                    }`}
                  >
                    {r}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowAddRole((v) => !v)}
                  className="px-5 py-2.5 rounded-xl font-medium text-sm border border-dashed border-indigo-300 text-indigo-600 hover:bg-indigo-50 transition-all"
                >
                  + Add role
                </button>
              </div>
            </div>

            {/* Add role form */}
            {showAddRole && (
              <div className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-5">
                <div className="font-semibold text-gray-900">Add a custom role</div>

                <input
                  className="w-full border rounded-xl p-3"
                  placeholder="Role name (e.g. DevOps Engineer)"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                />

                <div className="space-y-4">
                  {newRoleSkills.map((sk, skillIdx) => (
                    <div key={skillIdx} className="border rounded-xl p-4 space-y-3">
                      <div className="flex gap-3 items-center">
                        <input
                          className="flex-1 border rounded-xl p-3"
                          placeholder="Skill name (e.g. Docker)"
                          value={sk.skill}
                          onChange={(e) => updateNewSkill(skillIdx, "skill", e.target.value)}
                        />
                        <div className="flex flex-col items-center gap-1 min-w-32">
                          <span className="text-xs text-gray-500">
                            Importance: {Math.round(sk.importance * 100)}%
                          </span>
                          <input
                            type="range"
                            min="0.1"
                            max="1"
                            step="0.05"
                            value={sk.importance}
                            onChange={(e) =>
                              updateNewSkill(skillIdx, "importance", parseFloat(e.target.value))
                            }
                            className="w-full accent-indigo-600"
                          />
                        </div>
                        {newRoleSkills.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSkillRow(skillIdx)}
                            className="text-red-400 hover:text-red-600 text-xl font-bold leading-none"
                          >
                            ×
                          </button>
                        )}
                      </div>

                      <div className="space-y-2 pl-1">
                        <div className="text-xs text-gray-500 font-medium">Roadmap steps</div>
                        {sk.roadmap.map((step, stepIdx) => (
                          <div key={stepIdx} className="flex gap-2 items-center">
                            <span className="text-indigo-400 text-sm">→</span>
                            <input
                              className="flex-1 border rounded-lg p-2 text-sm"
                              placeholder={`Step ${stepIdx + 1}`}
                              value={step}
                              onChange={(e) =>
                                updateNewSkillRoadmapStep(skillIdx, stepIdx, e.target.value)
                              }
                            />
                            {sk.roadmap.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeRoadmapStep(skillIdx, stepIdx)}
                                className="text-gray-400 hover:text-red-500 text-sm"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addRoadmapStep(skillIdx)}
                          className="text-xs text-indigo-600 hover:underline mt-1"
                        >
                          + Add step
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addSkillRow}
                  className="text-sm text-indigo-600 border border-dashed border-indigo-300 rounded-xl px-4 py-2 hover:bg-indigo-50 w-full"
                >
                  + Add another skill
                </button>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={saveNewRole}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm"
                  >
                    Save role
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddRole(false)}
                    className="px-6 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-medium text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Skills grid */}
            {currentSkills.length > 0 && (
              <div>
                <div className="font-semibold text-gray-700 mb-3">
                  Skills roadmap for{" "}
                  <span className="text-indigo-700">{placementRole}</span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {currentSkills.map((item, index) => (
                    <div
                      key={index}
                      className="bg-white rounded-2xl border p-5 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-semibold text-gray-900">{item.skill}</div>
                        <span
                          className={`text-xs px-2.5 py-1 rounded-full font-medium ${importanceColor(
                            item.importance
                          )}`}
                        >
                          {importanceLabel(item.importance)}
                        </span>
                      </div>

                      <div className="mt-3">
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-1.5 bg-indigo-500 rounded-full"
                            style={{ width: `${Math.round(item.importance * 100)}%` }}
                          />
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          Importance: {Math.round(item.importance * 100)}%
                        </div>
                      </div>

                      <ul className="mt-3 space-y-1.5">
                        {(item.roadmap || []).map((step, i) => (
                          <li key={i} className="text-sm text-gray-600 flex gap-2">
                            <span className="text-indigo-400 mt-0.5">→</span>
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        {/* Footer */}
        <footer className="mt-12 border-t border-gray-200/60 pt-6 pb-2 text-center">
          <p className="text-sm text-gray-500 font-medium">
            Developed with <span className="text-red-500 animate-pulse inline-block">❤️</span> by{" "}
            <span className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors">
              Mohanapriya Kumar
            </span>
          </p>
        </footer>
      </div>
    </div>
  );
}