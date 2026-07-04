export default function Sidebar({ active, onNavigate, user }) {
  const items = [
    ["overview", "Overview"],
    ["subjects", "Subjects"],
    ["syllabus", "Syllabus"],
    ["quiz", "Quiz"],
    ["study", "Study Session"],
    ["placements", "Placements"],
  ];

  return (
    <aside className="w-72 min-h-screen bg-white border-r px-4 py-6">
      <div className="px-2">
        <div className="text-xl font-bold text-indigo-700">Learning Companion</div>
        <div className="text-sm text-gray-500 mt-1">{user?.name || "Student"}</div>
      </div>
      <div className="mt-6 space-y-2">
        {items.map(([key, label]) => (
          <button
            key={key}
            onClick={() => onNavigate(key)}
            className={`w-full text-left px-4 py-3 rounded-xl ${active === key ? "bg-indigo-50 text-indigo-700 font-semibold" : "hover:bg-gray-50 text-gray-700"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-8 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white p-4 text-sm">
        <div className="font-semibold">No static demo cards now</div>
        <div className="mt-2 opacity-90">This app starts from your mode, your syllabus, your subjects, your quizzes, and your study logs.</div>
      </div>
    </aside>
  );
}
