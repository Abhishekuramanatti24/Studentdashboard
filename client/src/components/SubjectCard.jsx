// components/SubjectCard.jsx
import { FiBookOpen, FiChevronRight } from 'react-icons/fi';
import ProgressBar from './ProgressBar';

const SUBJECT_COLORS = {
  Anatomy: 'bg-rose-50 text-rose-500 shadow-sm border border-rose-100',
  Physiology: 'bg-brand-50 text-brand-600 shadow-sm border border-brand-100',
  Biochemistry: 'bg-accent-50 text-accent-600 shadow-sm border border-accent-100',
  Microbiology: 'bg-amber-50 text-amber-600 shadow-sm border border-amber-100',
};

export default function SubjectCard({ subject, onContinue }) {
  const colorClass = SUBJECT_COLORS[subject.name] || 'bg-slate-100 text-slate-500';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col gap-4 hover:shadow-md transition">
      {/* Subject Cover Image */}
      <div className="h-28 rounded-xl bg-slate-50 overflow-hidden relative select-none">
        <img
          src={subject.image || `/images/anatomy.png`}
          alt={subject.name}
          className="w-full h-full object-cover"
        />
        <div className={`absolute top-2.5 left-2.5 w-8 h-8 rounded-lg flex items-center justify-center ${colorClass}`}>
          <FiBookOpen size={16} />
        </div>
      </div>

      <div className="min-w-0">
        <h4 className="font-bold text-slate-800 text-base truncate">{subject.name}</h4>
        <p className="text-xs text-slate-400 font-semibold mt-0.5">
          {subject.completedChapters}/{subject.totalChapters} chapters completed
        </p>
      </div>

      <ProgressBar percent={subject.progress} size="sm" />

      <button
        onClick={() => onContinue?.(subject)}
        className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 hover:bg-brand-50 rounded-xl py-2.5 transition border border-transparent hover:border-brand-100 cursor-pointer mt-1"
      >
        Continue Learning
        <FiChevronRight size={14} />
      </button>
    </div>
  );
}
