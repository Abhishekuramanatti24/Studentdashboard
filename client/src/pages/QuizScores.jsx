// pages/QuizScores.jsx
import { useEffect, useState } from 'react';
import { FiAward, FiSearch, FiCalendar, FiPercent } from 'react-icons/fi';
import { dashboardService } from '../services/dashboard.service';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

const SUBJECT_OPTIONS = ['All', 'Anatomy', 'Physiology', 'Biochemistry', 'Microbiology'];
const SORT_OPTIONS = [
  { value: 'date-desc', label: 'Date: Newest First' },
  { value: 'date-asc', label: 'Date: Oldest First' },
  { value: 'score-desc', label: 'Score: High to Low' },
  { value: 'score-asc', label: 'Score: Low to High' },
];

export default function QuizScores() {
  const { showToast } = useToast();

  const [quizScores, setQuizScores] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedSort, setSelectedSort] = useState('date-desc');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let isMounted = true;
    dashboardService
      .getQuizScores()
      .then((data) => {
        if (isMounted) {
          setQuizScores(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          showToast('Failed to load quiz scores.', 'error');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [showToast]);

  // Filtering + Sorting logic
  const filtered = quizScores.filter((q) => {
    const matchSubject = selectedSubject === 'All' || q.subject.toLowerCase() === selectedSubject.toLowerCase();
    const matchSearch = q.topic.toLowerCase().includes(searchQuery.toLowerCase()) || q.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSubject && matchSearch;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (selectedSort === 'date-desc') {
      return new Date(b.date) - new Date(a.date);
    } else if (selectedSort === 'date-asc') {
      return new Date(a.date) - new Date(b.date);
    } else if (selectedSort === 'score-desc') {
      return (b.score / b.totalMarks) - (a.score / a.totalMarks);
    } else if (selectedSort === 'score-asc') {
      return (a.score / a.totalMarks) - (b.score / b.totalMarks);
    }
    return 0;
  });

  if (loading) {
    return <Loader fullScreen label="Loading quiz scores..." />;
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Title */}
      <div className="flex items-center gap-2">
        <FiAward className="text-brand-600" size={22} />
        <h1 className="text-2xl font-bold text-slate-800">Quiz Scores</h1>
      </div>

      {/* Filter and Sort Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search quizzes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex gap-3 flex-wrap">
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-brand-500/20 outline-none focus:border-brand-500 text-slate-600 font-semibold"
          >
            {SUBJECT_OPTIONS.map((sub) => (
              <option key={sub} value={sub}>
                Subject: {sub}
              </option>
            ))}
          </select>

          <select
            value={selectedSort}
            onChange={(e) => setSelectedSort(e.target.value)}
            className="px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-brand-500/20 outline-none focus:border-brand-500 text-slate-600 font-semibold"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* List */}
      {sorted.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500 text-sm font-semibold">
          No quiz scores found matching filters.
        </div>
      ) : (
        <div className="space-y-4">
          {sorted.map((quiz) => {
            const percentage = Math.round((quiz.score / quiz.totalMarks) * 100);
            
            // Color scheme based on score
            let colorClass = 'bg-brand-600'; // teal
            let textClass = 'text-brand-700 bg-brand-50 border-brand-100';
            if (percentage >= 80) {
              colorClass = 'bg-green-500';
              textClass = 'text-green-700 bg-green-50 border-green-100';
            } else if (percentage < 60) {
              colorClass = 'bg-red-500';
              textClass = 'text-red-700 bg-red-50 border-red-100';
            } else {
              colorClass = 'bg-amber-500';
              textClass = 'text-amber-700 bg-amber-50 border-amber-100';
            }

            return (
              <div
                key={quiz.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 hover:shadow-xs transition"
              >
                {/* Upper info */}
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <span className="bg-brand-50 text-brand-700 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                      {quiz.subject}
                    </span>
                    <h3 className="font-bold text-slate-800 text-base sm:text-lg tracking-tight">
                      {quiz.topic}
                    </h3>
                  </div>

                  {/* Circle score badge */}
                  <div className={`border font-bold text-sm px-3 py-1.5 rounded-xl flex items-center gap-1.5 shrink-0 ${textClass}`}>
                    <FiPercent size={14} />
                    <span>{percentage}%</span>
                  </div>
                </div>

                {/* Performance progress bar */}
                <div className="space-y-1.5">
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
                    <div className="flex items-center gap-1">
                      <FiCalendar size={13} />
                      <span>{new Date(quiz.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                    <span>
                      Score: {quiz.score} / {quiz.totalMarks} Marks
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
