import { useState } from "react";
import client from "../api/client";

export default function AuthPage({ onAuthenticated }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const url = isLogin ? "/auth/login" : "/auth/register";
      const payload = isLogin ? { email: form.email, password: form.password } : form;
      const { data } = await client.post(url, payload);
      localStorage.setItem("ulc_token", data.token);
      onAuthenticated(data.student);
    } catch (err) {
      setError(err?.response?.data?.detail || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-slate-100 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-4xl grid md:grid-cols-2 bg-white rounded-3xl shadow-lg overflow-hidden border">
        <div className="p-8 bg-indigo-700 text-white">
          <div className="text-3xl font-bold">Unified Academic & Skill Learning Companion</div>
          <div className="mt-4 text-indigo-100 leading-7">
            Choose academic exam preparation or placement preparation, store syllabus by subject,
            generate dynamic quizzes, track weak topics, and build a real daily study workflow.
          </div>
          <div className="mt-8 bg-white/10 rounded-2xl p-4 text-sm">
            Built around your syllabus, quiz performance, previous year papers, study time, and target role.
          </div>
        </div>
        <div className="p-8">
          <div className="text-2xl font-bold text-gray-900">{isLogin ? "Login" : "Create account"}</div>
          <div className="text-sm text-gray-500 mt-1">Start with your own profile instead of static demo data.</div>
          <form onSubmit={submit} className="mt-6 space-y-4">
            {!isLogin && (
              <input className="w-full border rounded-xl p-3" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            )}
            <input className="w-full border rounded-xl p-3" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <input className="w-full border rounded-xl p-3" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            {error && <div className="text-sm text-red-600">{error}</div>}
            <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl p-3 font-semibold" disabled={loading}>
              {loading ? "Please wait..." : isLogin ? "Login" : "Register"}
            </button>
          </form>
          <button className="text-sm text-indigo-700 mt-4" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "New user? Register here" : "Already have an account? Login"}
          </button>
        </div>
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
