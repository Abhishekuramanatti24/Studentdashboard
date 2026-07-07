// components/TopicCard.jsx
import { FiClock, FiCheckCircle, FiPlayCircle } from 'react-icons/fi';

const DIFFICULTY_STYLES = {
  Easy: 'bg-green-50 text-green-600',
  Medium: 'bg-amber-50 text-amber-600',
  Hard: 'bg-red-50 text-red-600',
};

export default function TopicCard({ topic, onStart }) {
  const difficultyClass = DIFFICULTY_STYLES[topic.difficulty] || 'bg-slate-100 text-slate-500';

  return (
    <div className="bg-white rounded-xl card-shadow p-5 flex items-center gap-4">
      <div
        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
          topic.completed ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-400'
        }`}
      >
        <FiCheckCircle size={20} />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-slate-800 truncate">{topic.name}</h3>
        <div className="flex items-center gap-3 mt-1.5">
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <FiClock size={13} />
            {topic.studyTime}
          </span>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${difficultyClass}`}>
            {topic.difficulty}
          </span>
          {topic.completed && (
            <span className="text-xs font-medium text-green-600">Completed</span>
          )}
        </div>
      </div>

      <button
        onClick={() => onStart?.(topic)}
        className="flex items-center gap-1.5 text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 rounded-lg px-4 py-2 transition shrink-0"
      >
        <FiPlayCircle size={15} />
        <span className="hidden sm:inline">{topic.completed ? 'Review' : 'Start Learning'}</span>
      </button>
    </div>
  );
}
