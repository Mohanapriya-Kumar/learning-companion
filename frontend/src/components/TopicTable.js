export default function TopicTable({ rows = [] }) {
  return (
    <div className="bg-white rounded-2xl border overflow-hidden">
      <div className="p-5 border-b">
        <div className="font-semibold text-gray-900">Prioritized Topics</div>
        <div className="text-xs text-gray-500 mt-1">Priority comes from syllabus importance, previous papers, quiz weakness, confidence, and study time.</div>
      </div>
      <div className="p-5 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="pb-3">Topic</th>
              <th className="pb-3">Module</th>
              <th className="pb-3">Importance</th>
              <th className="pb-3">Difficulty</th>
              <th className="pb-3">Accuracy</th>
              <th className="pb-3">Minutes</th>
              <th className="pb-3">Priority</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id || r.name} className="border-b last:border-b-0">
                <td className="py-3 font-medium text-gray-900">{r.name}</td>
                <td className="py-3 text-gray-600">{r.module || "-"}</td>
                <td className="py-3">{r.importance}</td>
                <td className="py-3">{r.difficulty}</td>
                <td className="py-3">{r.quiz_accuracy || 0}%</td>
                <td className="py-3">{r.minutes_studied || 0}</td>
                <td className="py-3 text-indigo-700 font-semibold">{Number(r.priority_score || 0).toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <div className="text-sm text-gray-500">No topic priorities yet. Add a subject first.</div>}
      </div>
    </div>
  );
}
