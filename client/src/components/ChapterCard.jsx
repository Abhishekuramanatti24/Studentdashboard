// components/ChapterCard.jsx
import { FiClock, FiCheckCircle, FiPlayCircle, FiChevronRight } from 'react-icons/fi';
import ProgressBar from './ProgressBar';

const STATUS_CONFIG = {
  completed: {
    label: 'Completed',
    badgeClass: 'bg-green-50 text-green-600',
    icon: <FiCheckCircle size={14} />,
    buttonLabel: 'Review',
  },
  'in-progress': {
    label: 'In Progress',
    badgeClass: 'bg-amber-50 text-amber-600',
    icon: <FiPlayCircle size={14} />,
    buttonLabel: 'Continue',
  },
  'not-started': {
    label: 'Not Started',
    badgeClass: 'bg-slate-100 text-slate-500',
    icon: null,
    buttonLabel: 'Start',
  },
};

export default function ChapterCard({ chapter, onOpen }) {
  const statusConfig = STATUS_CONFIG[chapter.status] || STATUS_CONFIG['not-started'];

  return (
    <div className="bg-white rounded-xl card-shadow p-5 flex flex-col gap-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-800">{chapter.name}</h3>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{chapter.description}</p>
        </div>
        <span
          className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${statusConfig.badgeClass}`}
        >
          {statusConfig.icon}
          {statusConfig.label}
        </span>
      </div>

      <ProgressBar percent={chapter.progress} size="sm" />

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          {chapter.completedTopics}/{chapter.totalTopics} topics
        </span>
        <span className="flex items-center gap-1">
          <FiClock size={13} />
          {chapter.estimatedDuration}
        </span>
      </div>

      <button
        onClick={() => onOpen?.(chapter)}
        className="w-full flex items-center justify-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700 hover:bg-brand-50 rounded-lg py-2 transition"
      >
        {statusConfig.buttonLabel}
        <FiChevronRight size={16} />
      </button>
    </div>
  );
}
