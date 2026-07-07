// pages/LearningUnit.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiPlayCircle,
  FiFileText,
  FiClock,
  FiCheckCircle,
  FiTarget,
} from 'react-icons/fi';

import { topicService } from '../services/topic.service';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import { exportLectureNotes } from '../utils/pdfGenerator';
import { getQuestionsForTopic } from '../utils/assessmentQuestions';
import { dashboardService } from '../services/dashboard.service';

const DIFFICULTY_STYLES = {
  Easy: 'bg-green-50 text-green-600',
  Medium: 'bg-amber-50 text-amber-600',
  Hard: 'bg-red-50 text-red-600',
};

export default function LearningUnit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [topic, setTopic] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [completing, setCompleting] = useState(false);

  // Quiz wizard states
  const [quizAttempt, setQuizAttempt] = useState(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizResultScore, setQuizResultScore] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setNotFound(false);
    setQuizStarted(false);
    setQuizSubmitted(false);
    setQuizAttempt(null);

    const fetchTopicAndProgress = async () => {
      try {
        const data = await topicService.getTopicById(id);
        if (isMounted) {
          setTopic(data);
          if (data.videos && data.videos.length > 0) {
            setActiveVideo(data.videos[0]);
          } else {
            setActiveVideo(null);
          }
        }

        // Fetch past quiz scores to find attempts for this topic
        const scores = await dashboardService.getQuizScores();
        if (isMounted) {
          const attempt = scores.find(
            (q) => q.subject === data.subjectName && q.topic === data.name
          );
          if (attempt) {
            setQuizAttempt(attempt);
          }
        }
      } catch (err) {
        if (isMounted) {
          if (err?.response?.status === 404) {
            setNotFound(true);
          } else {
            showToast('Could not load this topic. Please try again.', 'error');
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchTopicAndProgress();
    return () => {
      isMounted = false;
    };
  }, [id, showToast]);

  const handleStartQuiz = () => {
    if (!topic) return;
    const qList = getQuestionsForTopic(topic.subjectId, topic.name, topic.id);
    setQuestions(qList);
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setQuizStarted(true);
    setQuizSubmitted(false);
  };

  const handleSelectOption = (optionIndex) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: optionIndex,
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!topic) return;
    setSubmittingQuiz(true);
    try {
      let correctCount = 0;
      questions.forEach((q, idx) => {
        if (selectedAnswers[idx] === q.correctIndex) {
          correctCount += 1;
        }
      });

      const score = Math.round((correctCount / questions.length) * 100);

      const result = await dashboardService.submitQuizScore({
        subject: topic.subjectName,
        topic: topic.name,
        score: score,
        totalMarks: 100,
      });

      setQuizResultScore(result);
      setQuizAttempt(result);
      setQuizSubmitted(true);
      showToast(`Quiz completed! You scored ${score}%.`, 'success');
    } catch {
      showToast('Could not save quiz attempt. Please try again.', 'error');
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handleMarkComplete = async () => {
    setCompleting(true);
    try {
      const result = await topicService.completeTopic(id);
      setTopic((prev) => ({ ...prev, completed: true }));

      if (result.subject.completedChapters === result.subject.totalChapters) {
        showToast(`Subject complete! You've finished every chapter. 🎉`, 'success');
      } else if (result.chapter.status === 'completed') {
        showToast(`Chapter complete! Great work. 🎉`, 'success');
      } else {
        showToast('Topic marked as complete. Progress updated!', 'success');
      }
    } catch {
      showToast('Could not update progress. Please try again.', 'error');
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return <Loader fullScreen label="Loading learning unit..." />;
  }

  if (notFound || !topic) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-slate-500 mb-4">This topic could not be found.</p>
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

  const difficultyClass = DIFFICULTY_STYLES[topic.difficulty] || 'bg-slate-100 text-slate-500';

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <button
        onClick={() => navigate(`/subjects/${topic.subjectId}/chapters/${topic.chapterId}`)}
        className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700"
      >
        <FiArrowLeft size={16} />
        Back to Topics
      </button>

      {/* Header */}
      <div>
        <p className="text-xs text-slate-400">
          {topic.subjectName} · {topic.chapterName}
        </p>
        <h1 className="text-2xl font-bold text-slate-800 mt-1">{topic.name}</h1>
        <div className="flex items-center gap-3 mt-3">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${difficultyClass}`}>
            {topic.difficulty}
          </span>
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <FiClock size={13} />
            {topic.studyTime}
          </span>
          {topic.completed && (
            <span className="flex items-center gap-1 text-xs font-medium text-green-600">
              <FiCheckCircle size={13} />
              Completed
            </span>
          )}
        </div>
      </div>

      {/* Interactive Video Player & Playlist Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Video Player */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 rounded-2xl overflow-hidden aspect-video card-shadow relative group ring-1 ring-white/10">
            {activeVideo ? (
              <iframe
                src={activeVideo.url}
                title={activeVideo.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="w-full h-full"
              ></iframe>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-500">
                <div className="text-center">
                  <FiPlayCircle size={48} className="animate-pulse mb-2 text-brand-500 mx-auto" />
                  <p className="text-sm">Loading Video...</p>
                </div>
              </div>
            )}
          </div>
          {activeVideo && (
            <div className="bg-white rounded-xl card-shadow p-4 border border-slate-100">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-50 text-brand-700">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-600 animate-ping"></span>
                Now Playing: {activeVideo.type}
              </span>
              <h3 className="text-base font-bold text-slate-800 mt-2">{activeVideo.title}</h3>
              <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                <span>Instructor: <strong className="text-slate-700">{activeVideo.instructor}</strong></span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <FiClock size={12} />
                  {activeVideo.duration}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Playlist Sidebar */}
        <div className="bg-white rounded-2xl card-shadow border border-slate-100 flex flex-col overflow-hidden h-fit max-h-[460px]">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-600 animate-pulse"></span>
              Topic Playlist
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">{topic.videos?.length || 0} videos available</p>
          </div>
          <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
            {topic.videos?.map((video) => {
              const isActive = activeVideo?.id === video.id;
              const ytId = video.url.includes('/embed/') ? video.url.split('/embed/')[1]?.split('?')[0] : null;
              const thumbnail = ytId 
                ? `https://img.youtube.com/vi/${ytId}/mqdefault.jpg` 
                : 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=120&auto=format&fit=crop';

              return (
                <button
                  key={video.id}
                  onClick={() => setActiveVideo(video)}
                  className={`w-full text-left p-3 flex gap-3 transition-all hover:bg-slate-50 cursor-pointer ${
                    isActive ? 'bg-brand-50/60 hover:bg-brand-50/60 border-l-4 border-brand-600 pl-2' : ''
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="relative w-20 aspect-video rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                    <img
                      src={thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=120&auto=format&fit=crop';
                      }}
                    />
                    <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                      <FiPlayCircle className="text-white drop-shadow" size={16} />
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                    <p className={`text-xs font-semibold leading-tight line-clamp-2 ${
                      isActive ? 'text-brand-900 font-bold' : 'text-slate-700'
                    }`}>
                      {video.title}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                      <span className="truncate max-w-[80px]">{video.instructor}</span>
                      <span className="shrink-0">{video.duration}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* PDF notes generation */}
      <div className="bg-white rounded-xl card-shadow p-5 flex items-center gap-4">
        <div className="w-11 h-11 rounded-lg bg-red-50 text-red-500 flex items-center justify-center shrink-0">
          <FiFileText size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-slate-800 text-sm">{topic.name} — Lecture Notes.pdf</p>
          <p className="text-xs text-slate-400">PDF Study Notes (Dynamically Generated)</p>
        </div>
        <button
          onClick={() => {
            try {
              exportLectureNotes(topic);
              showToast('Lecture Notes PDF generated successfully!', 'success');
            } catch {
              showToast('Could not generate notes. Please try again.', 'error');
            }
          }}
          className="text-sm font-semibold text-brand-600 hover:text-brand-700 hover:bg-brand-50/50 px-3 py-1.5 rounded-lg transition shrink-0 cursor-pointer"
        >
          Download PDF
        </button>
      </div>

      {/* Description */}
      <div className="bg-white rounded-xl card-shadow p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-slate-700 mb-2">Description</h2>
        <p className="text-sm text-slate-600 leading-relaxed">{topic.description}</p>
      </div>

      {/* Objectives */}
      <div className="bg-white rounded-xl card-shadow p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-3">
          <FiTarget className="text-brand-600" size={16} />
          <h2 className="text-sm font-semibold text-slate-700">Learning Objectives</h2>
        </div>
        <ul className="space-y-2">
          {topic.objectives.map((objective, index) => (
            <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
              <span className="w-5 h-5 rounded-full bg-brand-50 text-brand-600 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                {index + 1}
              </span>
              {objective}
            </li>
          ))}
        </ul>
      </div>

      {/* Assessment section */}
      <div className="bg-white rounded-xl card-shadow p-5 sm:p-6 space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <FiTarget className="text-brand-600" size={20} />
          <h3 className="font-bold text-slate-800 text-base">Topic Assessment</h3>
        </div>

        {/* Case 1: Quiz Attempt already exists (show previous results) */}
        {!quizStarted && quizAttempt && (
          <div className="flex flex-col sm:flex-row items-center gap-6 py-4">
            <div className="relative w-20 h-20 shrink-0">
              <svg viewBox="0 0 100 100" className="w-20 h-20 -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#eef2f6" strokeWidth="8" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke={quizAttempt.score >= 80 ? '#22c55e' : quizAttempt.score >= 50 ? '#14b8a6' : '#f59e0b'}
                  strokeWidth="8"
                  strokeDasharray={263.89}
                  strokeDashoffset={263.89 - (quizAttempt.score / 100) * 263.89}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold text-slate-800">{quizAttempt.score}%</span>
              </div>
            </div>
            <div className="space-y-1 text-center sm:text-left flex-1">
              <p className="font-semibold text-slate-800 text-sm">You have completed this assessment</p>
              <p className="text-xs text-slate-500">
                Completed on {new Date(quizAttempt.date).toLocaleDateString()} with a score of {quizAttempt.score}/{quizAttempt.totalMarks}.
              </p>
            </div>
            <button
              onClick={handleStartQuiz}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-4 py-2.5 rounded-xl transition cursor-pointer"
            >
              Retake Assessment
            </button>
          </div>
        )}

        {/* Case 2: Quiz Not Started and No Attempt exists */}
        {!quizStarted && !quizAttempt && (
          <div className="text-center py-6 space-y-4">
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Test your understanding of the material by taking a quick 3-question multiple-choice assessment.
            </p>
            <button
              onClick={handleStartQuiz}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 px-5 py-2.5 rounded-xl transition shadow-md shadow-brand-600/10 cursor-pointer"
            >
              Start Assessment
            </button>
          </div>
        )}

        {/* Case 3: Active Quiz Wizard */}
        {quizStarted && !quizSubmitted && (
          <div className="space-y-5 animate-[fadeIn_0.3s_ease-out]">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
              <span>QUESTION {currentQuestionIndex + 1} OF {questions.length}</span>
              <span className="text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md">MCQ</span>
            </div>

            {/* Question Text */}
            <h4 className="font-semibold text-slate-800 text-sm leading-snug">
              {questions[currentQuestionIndex]?.question}
            </h4>

            {/* Options List */}
            <div className="space-y-3">
              {questions[currentQuestionIndex]?.options.map((option, idx) => {
                const isSelected = selectedAnswers[currentQuestionIndex] === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left p-4 rounded-xl border text-xs font-medium transition cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? 'border-brand-600 bg-brand-50/20 text-brand-700 font-semibold ring-2 ring-brand-600/10'
                        : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center border text-[10px] font-bold shrink-0 ${
                      isSelected ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 text-slate-400'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Controls Bar */}
            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
              <button
                onClick={handlePrevQuestion}
                disabled={currentQuestionIndex === 0}
                className="text-xs font-semibold text-slate-500 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed px-3 py-2 rounded-lg transition"
              >
                Back
              </button>

              <div className="flex gap-2">
                {currentQuestionIndex < questions.length - 1 ? (
                  <button
                    onClick={handleNextQuestion}
                    disabled={selectedAnswers[currentQuestionIndex] === undefined}
                    className="text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2.5 rounded-lg transition shadow-md shadow-brand-600/10 cursor-pointer"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitQuiz}
                    disabled={selectedAnswers[currentQuestionIndex] === undefined || submittingQuiz}
                    className="text-xs font-semibold text-white bg-green-600 hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed px-5 py-2.5 rounded-lg transition shadow-md shadow-green-600/10 cursor-pointer flex items-center gap-2"
                  >
                    {submittingQuiz ? 'Submitting...' : 'Submit Assessment'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Case 4: Assessment Completed (Detailed Explanations Sheet) */}
        {quizStarted && quizSubmitted && (
          <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
            {/* Score Ring Display */}
            <div className="flex flex-col sm:flex-row items-center gap-6 bg-slate-50/50 p-4 sm:p-5 rounded-2xl border border-slate-100">
              <div className="relative w-24 h-24 shrink-0">
                <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#eef2f6" strokeWidth="8" />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke={quizResultScore?.score >= 80 ? '#22c55e' : quizResultScore?.score >= 50 ? '#14b8a6' : '#f59e0b'}
                    strokeWidth="8"
                    strokeDasharray={263.89}
                    strokeDashoffset={263.89 - ((quizResultScore?.score || 0) / 100) * 263.89}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-bold text-slate-800">{quizResultScore?.score}%</span>
                </div>
              </div>
              <div className="space-y-1 text-center sm:text-left flex-1">
                <h4 className="font-bold text-slate-800 text-sm">Assessment Submitted Successfully!</h4>
                <p className="text-xs text-slate-500">
                  You scored {quizResultScore?.score}% on this attempt. Below is a breakdown of your answers and high-yield rationales.
                </p>
              </div>
              <button
                onClick={() => setQuizStarted(false)}
                className="text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 px-4 py-2.5 rounded-xl transition shadow-md shadow-brand-600/10 cursor-pointer"
              >
                Back to Topic
              </button>
            </div>

            {/* Questions Review Breakdown */}
            <div className="space-y-5">
              <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Answer Review & Rationales</h5>
              {questions.map((q, idx) => {
                const selectedIdx = selectedAnswers[idx];
                const isCorrect = selectedIdx === q.correctIndex;
                return (
                  <div key={idx} className="border border-slate-100 rounded-xl p-4 sm:p-5 space-y-3 bg-white">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <span className="text-xs font-bold text-slate-400">QUESTION {idx + 1}</span>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                        isCorrect ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'
                      }`}>
                        {isCorrect ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>

                    <p className="font-semibold text-slate-800 text-xs sm:text-sm leading-snug">{q.question}</p>

                    <div className="space-y-2">
                      {q.options.map((option, optIdx) => {
                        let btnStyle = 'border-slate-100 bg-slate-50/50 text-slate-500';
                        if (optIdx === q.correctIndex) {
                          btnStyle = 'border-green-300 bg-green-50/30 text-green-700 font-semibold';
                        } else if (optIdx === selectedIdx && !isCorrect) {
                          btnStyle = 'border-red-300 bg-red-50/30 text-red-700';
                        }
                        return (
                          <div
                            key={optIdx}
                            className={`p-3 rounded-lg border text-xs font-medium flex items-center gap-3 ${btnStyle}`}
                          >
                            <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 border ${
                              optIdx === q.correctIndex
                                ? 'bg-green-600 border-green-600 text-white'
                                : optIdx === selectedIdx
                                ? 'bg-red-600 border-red-600 text-white'
                                : 'border-slate-300 text-slate-400'
                            }`}>
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{option}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Rationale explanation box */}
                    <div className="bg-brand-50/20 border-l-2 border-brand-500 p-3 text-xs text-slate-600 rounded-r-lg mt-2 leading-relaxed">
                      <span className="font-semibold text-brand-700">Rationale: </span>
                      {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Mark as Complete */}
      <div className="flex justify-end pb-4">
        <button
          onClick={handleMarkComplete}
          disabled={topic.completed || completing}
          className={`flex items-center gap-2 font-medium px-6 py-3 rounded-lg transition ${
            topic.completed
              ? 'bg-green-50 text-green-600 cursor-default'
              : 'bg-brand-600 hover:bg-brand-700 text-white disabled:opacity-60'
          }`}
        >
          <FiCheckCircle size={18} />
          {topic.completed ? 'Completed' : completing ? 'Saving...' : 'Mark as Complete'}
        </button>
      </div>
    </main>
  );
}
