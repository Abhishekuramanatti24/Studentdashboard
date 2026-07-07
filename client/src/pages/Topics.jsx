// pages/Topics.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiArrowLeft, FiList } from 'react-icons/fi';

import { topicService } from '../services/topic.service';
import { useToast } from '../context/ToastContext';
import { TopicsSkeleton } from '../components/Skeletons';
import TopicCard from '../components/TopicCard';

export default function Topics() {
  const { subjectId, chapterId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [chapterInfo, setChapterInfo] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setNotFound(false);

    const fetchTopics = async () => {
      try {
        const data = await topicService.getTopicsByChapter(chapterId);
        if (isMounted) {
          setChapterInfo({ chapterName: data.chapterName, subjectId: data.subjectId });
          setTopics(data.topics);
        }
      } catch (err) {
        if (isMounted) {
          if (err?.response?.status === 404) {
            setNotFound(true);
          } else {
            showToast('Could not load topics. Please try again.', 'error');
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchTopics();
    return () => {
      isMounted = false;
    };
  }, [chapterId, showToast]);

  const handleStartTopic = (topic) => {
    navigate(`/topics/${topic.id}`);
  };

  if (loading) {
    return <TopicsSkeleton />;
  }

  if (notFound || !chapterInfo) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-slate-500 mb-4">This chapter could not be found.</p>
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

  const backToSubjectId = subjectId || chapterInfo.subjectId;

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <button
        onClick={() => navigate(`/subjects/${backToSubjectId}`)}
        className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700"
      >
        <FiArrowLeft size={16} />
        Back to Chapters
      </button>

      <div className="flex items-center gap-2">
        <FiList className="text-brand-600" size={22} />
        <h1 className="text-2xl font-bold text-slate-800">{chapterInfo.chapterName}</h1>
      </div>

      {topics.length === 0 ? (
        <div className="bg-white rounded-xl card-shadow p-10 text-center">
          <p className="text-sm text-slate-400">No topics available for this chapter yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {topics.map((topic) => (
            <TopicCard key={topic.id} topic={topic} onStart={handleStartTopic} />
          ))}
        </div>
      )}
    </main>
  );
}
