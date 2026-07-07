// pages/Profile.jsx
import { useEffect, useState } from 'react';
import { FiUser, FiMail, FiBookOpen, FiZap, FiAward, FiDownload, FiCheckCircle, FiLayers, FiCamera } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/auth.service';
import { dashboardService } from '../services/dashboard.service';
import { exportProgressReport } from '../utils/pdfGenerator';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

export default function Profile() {
  const { user, updateUserPhoto } = useAuth();
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showToast('Please select an image smaller than 2MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onloadstart = () => setUploading(true);
    reader.onerror = () => {
      showToast('Failed to read image file.', 'error');
      setUploading(false);
    };
    reader.onloadend = async () => {
      const base64Image = reader.result;
      try {
        const result = await authService.updateProfilePhoto(base64Image);
        updateUserPhoto(result.profileImage);
        showToast('Profile photo updated successfully!', 'success');
      } catch (err) {
        showToast(err?.response?.data?.message || 'Could not upload photo. Please try again.', 'error');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    let isMounted = true;
    dashboardService
      .getDashboard()
      .then((data) => {
        if (isMounted) {
          setDashboardData(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          showToast('Could not load progress statistics.', 'error');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [showToast]);

  const handleExportPDF = async () => {
    if (!user || !dashboardData) return;
    setExporting(true);
    try {
      exportProgressReport(user, dashboardData);
      showToast('Progress report PDF downloaded successfully.', 'success');
    } catch (err) {
      showToast('Failed to export PDF progress report.', 'error');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <Loader fullScreen label="Loading profile data..." />;
  }

  const stats = dashboardData?.quickStats || {
    completedTopics: 0,
    totalTopics: 151,
    completedChapters: 0,
    totalChapters: 31,
    completedSubjects: 0,
    totalSubjects: 4,
    studyStreakDays: 1,
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <FiUser className="text-brand-600" size={22} />
          <h1 className="text-2xl font-bold text-slate-800">My Student Profile</h1>
        </div>
        
        {dashboardData && (
          <button
            onClick={handleExportPDF}
            disabled={exporting}
            className="flex items-center gap-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-60 px-4 py-2.5 rounded-xl transition shadow-md shadow-brand-600/10 cursor-pointer"
          >
            <FiDownload size={16} />
            {exporting ? 'Generating PDF...' : 'Download Progress PDF'}
          </button>
        )}
      </div>

      {/* Profile Details Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 sm:gap-8">
        <div className="relative group w-24 h-24 sm:w-28 sm:h-28 shrink-0">
          <div className="w-full h-full rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden shadow-inner relative">
            <img
              src={user?.profileImage || '/images/avatar.png'}
              alt="Profile Avatar"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/avatar.png';
              }}
            />
            {uploading && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-2xl">
                <span className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              </div>
            )}
          </div>
          {!uploading && (
            <label
              htmlFor="avatar-upload"
              className="absolute -bottom-1 -right-1 w-8 h-8 sm:w-9 sm:h-9 bg-brand-600 hover:bg-brand-700 text-white rounded-xl flex items-center justify-center cursor-pointer shadow-lg transition-transform group-hover:scale-105 active:scale-95 border border-white"
              title="Change profile picture"
            >
              <FiCamera size={15} />
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        <div className="flex-1 space-y-3.5 text-center md:text-left min-w-0">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800 leading-tight truncate">
              {user?.name}
            </h2>
            <p className="text-brand-600 font-semibold text-sm mt-0.5">Medical Student</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-500 text-sm max-w-lg mx-auto md:mx-0">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <FiMail className="text-slate-400 shrink-0" size={16} />
              <span className="truncate">{user?.email}</span>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <FiBookOpen className="text-slate-400 shrink-0" size={16} />
              <span>{user?.course}</span>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <FiLayers className="text-slate-400 shrink-0" size={16} />
              <span>{user?.semester}</span>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <FiZap className="text-slate-400 shrink-0" size={16} />
              <span>Streak: {stats.studyStreakDays} Days</span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Statistics Dashboard */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
          Academic Progress Metrics
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Card 1 */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600 shrink-0">
              <FiCheckCircle size={24} />
            </div>
            <div className="min-w-0">
              <span className="block text-slate-400 text-xs font-semibold uppercase tracking-wide">
                Completed Topics
              </span>
              <span className="block font-bold text-slate-800 text-xl mt-0.5">
                {stats.completedTopics} <span className="text-xs text-slate-400 font-normal">/ {stats.totalTopics}</span>
              </span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
              <FiLayers size={24} />
            </div>
            <div className="min-w-0">
              <span className="block text-slate-400 text-xs font-semibold uppercase tracking-wide">
                Chapters Finished
              </span>
              <span className="block font-bold text-slate-800 text-xl mt-0.5">
                {stats.completedChapters} <span className="text-xs text-slate-400 font-normal">/ {stats.totalChapters}</span>
              </span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent-50 flex items-center justify-center text-accent-600 shrink-0">
              <FiAward size={24} />
            </div>
            <div className="min-w-0">
              <span className="block text-slate-400 text-xs font-semibold uppercase tracking-wide">
                Overall Progress
              </span>
              <span className="block font-bold text-slate-800 text-xl mt-0.5">
                {dashboardData?.overallProgress || 0}%
              </span>
            </div>
          </div>
        </div>

        {/* Detailed subject bars */}
        {dashboardData?.recentSubjects && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <h4 className="font-bold text-slate-800 text-sm">Subject-wise Completion Breakdown</h4>
            <div className="space-y-3.5">
              {dashboardData.recentSubjects.map((subject) => (
                <div key={subject.id} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
                    <span>{subject.name}</span>
                    <span>{subject.progress}% ({subject.completedChapters}/{subject.totalChapters} Chapters)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-600 rounded-full transition-all duration-500"
                      style={{ width: `${subject.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
