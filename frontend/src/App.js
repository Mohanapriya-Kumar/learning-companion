import { useEffect, useState } from "react";
import client from "./api/client";
import AuthPage from "./components/AuthPage";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    const token = localStorage.getItem("ulc_token");
    if (!token) {
      setLoading(false);
      setUser(null);
      return;
    }
    try {
      const { data } = await client.get("/auth/me");
      setUser(data);
    } catch {
      localStorage.removeItem("ulc_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const logout = () => {
    localStorage.removeItem("ulc_token");
    setUser(null);
  };

  if (loading) {
    return <div className="min-h-screen grid place-items-center">Loading...</div>;
  }

  if (!user) {
    return <AuthPage onAuthenticated={() => loadUser()} />;
  }

  return <Dashboard user={user} refreshUser={loadUser} onLogout={logout} />;
}
