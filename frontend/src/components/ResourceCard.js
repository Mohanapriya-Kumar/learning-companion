export default function ResourceCard({ title, type, url, score }) {
  return (
    <div className="bg-white rounded-2xl border p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="font-semibold text-indigo-700">{title}</div>
        {type ? <span className="text-xs px-2 py-1 rounded-full bg-indigo-50 text-indigo-700">{type}</span> : null}
      </div>
      {score ? <div className="text-sm text-gray-500 mt-2">Match score: {Math.round(score * 100)}%</div> : null}
      {url ? (
        <a href={url} target="_blank" rel="noreferrer" className="inline-block mt-4 text-sm text-blue-700 underline">
          Open resource
        </a>
      ) : null}
    </div>
  );
}
