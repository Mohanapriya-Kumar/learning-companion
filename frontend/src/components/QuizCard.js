import { useState } from "react";

export default function QuizCard({ quiz = [], onSubmit }) {
  const [answers, setAnswers] = useState({});

  const submit = () => {
    const total = quiz.length;
    let correct = 0;
    const wrongTopics = [];
    quiz.forEach((q, idx) => {
      if (answers[idx] === q.answer) correct += 1;
      else wrongTopics.push(q.topic || q.question);
    });
    const score = total ? Math.round((correct / total) * 100) : 0;
    onSubmit({ score, totalQuestions: total, wrongTopics });
  };

  return (
    <div className="bg-white rounded-2xl border p-5">
      <div className="font-semibold text-gray-900">Baseline quiz</div>
      <div className="text-xs text-gray-500 mt-1">Use this to estimate strong and weak areas before scheduling study.</div>
      <div className="space-y-5 mt-5">
        {quiz.map((q, idx) => (
          <div key={idx} className="border rounded-2xl p-4">
            <div className="font-medium text-gray-900">{idx + 1}. {q.question}</div>
            <div className="mt-3 space-y-2">
              {q.options?.map((option) => (
                <label key={option} className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="radio" name={`q_${idx}`} value={option} checked={answers[idx] === option} onChange={() => setAnswers({ ...answers, [idx]: option })} />
                  {option}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
      {quiz.length > 0 && <button onClick={submit} className="mt-5 w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold">Submit quiz</button>}
      {!quiz.length && <div className="text-sm text-gray-500 mt-4">Select a subject and load quiz first.</div>}
    </div>
  );
}
