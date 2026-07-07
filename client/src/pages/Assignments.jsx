// pages/Assignments.jsx
import { useEffect, useState } from 'react';
import { FiClipboard, FiSearch, FiCheckCircle, FiClock, FiAlertCircle } from 'react-icons/fi';
import { dashboardService } from '../services/dashboard.service';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

const SUBJECT_OPTIONS = ['All', 'Anatomy', 'Physiology', 'Biochemistry', 'Microbiology'];
const STATUS_OPTIONS = ['All', 'Pending', 'Submitted'];

export default function Assignments() {
  const { showToast } = useToast();

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submittingIds, setSubmittingIds] = useState(new Set());

  // Filters
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let isMounted = true;
    dashboardService
      .getAssignments()
      .then((data) => {
        if (isMounted) {
          setAssignments(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          showToast('Failed to load assignments.', 'error');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [showToast]);

  const handleSubmit = async (assignmentId) => {
    setSubmittingIds((prev) => {
      const next = new Set(prev);
      next.add(assignmentId);
      return next;
    });

    try {
      const updated = await dashboardService.submitAssignment(assignmentId);
      setAssignments((prev) =>
        prev.map((a) => (a.id === assignmentId ? { ...a, status: 'submitted' } : a))
      );
      showToast(`Submitted: "${updated.title}" successfully!`, 'success');
    } catch (err) {
      showToast('Failed to submit assignment. Please try again.', 'error');
    } finally {
      setSubmittingIds((prev) => {
        const next = new Set(prev);
        next.delete(assignmentId);
        return next;
      });
    }
  };

  // Filter logic
  const filtered = assignments.filter((a) => {
    const matchSubject = selectedSubject === 'All' || a.subject.toLowerCase() === selectedSubject.toLowerCase();
    const matchStatus = selectedStatus === 'All' || a.status.toLowerCase() === selectedStatus.toLowerCase();
    const matchSearch =
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSubject && matchStatus && matchSearch;
  });

  if (loading) {
    return <Loader fullScreen label="Loading assignments..." />;
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Title */}
      <div className="flex items-center gap-2">
        <FiClipboard className="text-brand-600" size={22} />
        <h1 className="text-2xl font-bold text-slate-800">Assignments</h1>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search assignments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex gap-3 flex-wrap">
          <div className="flex flex-col">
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
          </div>

          <div className="flex flex-col">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-brand-500/20 outline-none focus:border-brand-500 text-slate-600 font-semibold"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  Status: {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
          <FiAlertCircle className="mx-auto text-slate-400" size={32} />
          <p className="text-sm font-semibold text-slate-500">No assignments found matching filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((assignment) => {
            const isSubmitted = assignment.status === 'submitted';
            const isPending = assignment.status === 'pending';
            const isOverdue = isPending && new Date(assignment.dueDate) < new Date();
            const submitInProgress = submittingIds.has(assignment.id);

            return (
              <div
                key={assignment.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-xs transition"
              >
                {/* Details */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-brand-50 text-brand-700 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                      {assignment.subject}
                    </span>
                    {isOverdue && (
                      <span className="bg-red-50 text-red-700 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center gap-1">
                        Overdue
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-800 text-base sm:text-lg tracking-tight">
                    {assignment.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                    <FiClock size={13} />
                    <span>Due: {new Date(assignment.dueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>

                {/* Status / Submit button */}
                <div className="w-full sm:w-auto flex items-center justify-end gap-3 self-stretch sm:self-center shrink-0">
                  {isSubmitted ? (
                    <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-3 py-1.5 rounded-xl border border-green-100 font-semibold text-xs select-none">
                      <FiCheckCircle size={14} />
                      <span>Submitted</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleSubmit(assignment.id)}
                      disabled={submitInProgress}
                      className="w-full sm:w-auto bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition shadow-xs hover:shadow-md hover:shadow-brand-600/10 disabled:opacity-60 cursor-pointer"
                    >
                      {submitInProgress ? 'Submitting...' : 'Submit Report'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
