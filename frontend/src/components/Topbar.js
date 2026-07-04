export default function Topbar({ title, subtitle, user, onLogout }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <p className="text-sm text-gray-500">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="px-4 py-2 rounded-xl bg-white border text-sm text-gray-700">
          {user?.current_mode ? `Mode: ${user.current_mode}` : "Choose a mode"}
        </div>
        <button onClick={onLogout} className="px-4 py-2 rounded-xl bg-gray-900 text-white text-sm">Logout</button>
      </div>
    </div>
  );
}
