import React, { useState, useEffect } from "react";
import client from "../api/client";

const ROLES = [
  "Software Engineer",
  "Data Analyst",
  "ML Engineer",
  "Backend Developer",
];

export default function PlacementPlanner() {
  const [role, setRole] = useState(ROLES[0]);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchPlacement = async (selectedRole) => {
    setLoading(true);
    setError("");
    try {
      const res = await client.get("/placement", {
        params: { role: selectedRole },
      });
      setData(res.data);
    } catch (err) {
      console.error(err);
      setError("Could not load placement data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch when component mounts or role changes
  useEffect(() => {
    if (role) fetchPlacement(role);
  }, [role]);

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

  return (
    <div className="space-y-6">
      {/* Role Selector */}
      <div className="bg-white rounded-2xl border p-5">
        <div className="font-semibold text-gray-900 text-lg">
          Select your target role
        </div>
        <p className="text-sm text-gray-500 mt-1">
          The app will recommend the skills and learning roadmap based on your
          selected role.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {ROLES.map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`px-5 py-2.5 rounded-xl font-medium text-sm border transition-all ${
                role === r
                  ? "bg-indigo-600 text-white border-indigo-600 shadow"
                  : "bg-white text-gray-700 border-gray-200 hover:border-indigo-400 hover:text-indigo-600"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading && (
        <div className="text-center text-gray-500 py-10 text-sm">
          Loading recommendations...
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-sm">
          {error}
        </div>
      )}

      {!loading && data.length > 0 && (
        <div>
          <div className="font-semibold text-gray-700 mb-3">
            Skills roadmap for{" "}
            <span className="text-indigo-700">{role}</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {data.map((item, index) => (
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
  );
}