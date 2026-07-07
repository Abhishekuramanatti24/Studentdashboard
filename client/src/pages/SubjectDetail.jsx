// pages/SubjectDetail.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiArrowLeft, FiBookOpen, FiLayers } from 'react-icons/fi';

import { subjectService } from '../services/subject.service';
import { chapterService } from '../services/chapter.service';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import ProgressBar from '../components/ProgressBar';
import ChapterCard from '../components/ChapterCard';

const SUBJECT_COLORS = {
  Anatomy: 'bg-rose-50 text-rose-500',
  Physiology: 'bg-brand-50 text-brand-600',
  Biochemistry: 'bg-accent-50 text-accent-600',
  Microbiology: 'bg-amber-50 text-amber-600',
};

export default function SubjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [subject, setSubject] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setNotFound(false);

    const fetchData = async () => {
      try {
        // Fetch subject details and its chapters in parallel — both depend
        // only on the id in the URL, not on each other.
        const [subjectData, chaptersData] = await Promise.all([
          subjectService.getSubjectById(id),
          chapterService.getChaptersBySubject(id),
        ]);
        if (isMounted) {
          setSubject(subjectData);
          setChapters(chaptersData.chapters);
        }
      } catch (err) {
        if (isMounted) {
          if (err?.response?.status === 404) {
            setNotFound(true);
          } else {
            showToast('Could not load this subject. Please try again.', 'error');
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [id, showToast]);

  const handleOpenChapter = (chapter) => {
    navigate(`/subjects/${chapter.subjectId}/chapters/${chapter.id}`);
  };

  if (loading) {
    return <Loader fullScreen label="Loading subject..." />;
  }

  if (notFound || !subject) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-slate-500 mb-4">This subject could not be found.</p>
        <Link
          to="/subjects"
          className="inline-flex items-center gap-2 text-brand-600 hover:text-brand-700 font-medium"
        >
          <FiArrowLeft size={16} />
          Back to Subjects
        </Link>
      </main>
    );
  }

  const colorClass = SUBJECT_COLORS[subject.name] || 'bg-slate-100 text-slate-500';

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <button
        onClick={() => navigate('/subjects')}
        className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700"
      >
        <FiArrowLeft size={16} />
        Back to Subjects
      </button>

      {/* Subject header */}
      <div className="bg-white rounded-xl card-shadow p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className={`w-16 h-16 rounded-xl flex items-center justify-center shrink-0 ${colorClass}`}>
            <FiBookOpen size={28} />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-slate-800">{subject.name}</h1>
            <p className="text-sm text-slate-500 mt-1">{subject.description}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div className="sm:col-span-2">
            <ProgressBar percent={subject.progress} />
          </div>
          <p className="text-sm text-slate-500 sm:text-right">
            <span className="font-semibold text-slate-800">{subject.completedChapters}</span> /{' '}
            {subject.totalChapters} chapters completed
          </p>
        </div>
      </div>

      {/* Chapters */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <FiLayers className="text-brand-600" size={18} />
          <h2 className="text-sm font-semibold text-slate-700">
            Chapters ({chapters.length})
          </h2>
        </div>

        {chapters.length === 0 ? (
          <div className="bg-white rounded-xl card-shadow p-10 text-center">
            <p className="text-sm text-slate-400">No chapters available for this subject yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {chapters.map((chapter) => (
              <ChapterCard key={chapter.id} chapter={chapter} onOpen={handleOpenChapter} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
