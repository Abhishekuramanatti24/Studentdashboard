import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiUser,
  FiBookOpen,
  FiArrowLeft,
  FiCalendar,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/auth.service';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Mode state: 'login' | 'register' | 'forgot' | 'reset'
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [resetEmail, setResetEmail] = useState('');

  // Forms
  const {
    register: loginReg,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
    reset: resetLoginForm,
  } = useForm({ mode: 'onBlur' });

  const {
    register: registerReg,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors },
    reset: resetRegisterForm,
  } = useForm({ mode: 'onBlur' });

  const {
    register: forgotReg,
    handleSubmit: handleForgotSubmit,
    formState: { errors: forgotErrors },
    reset: resetForgotForm,
  } = useForm({ mode: 'onBlur' });

  const {
    register: resetReg,
    handleSubmit: handleResetSubmit,
    formState: { errors: resetErrors },
    reset: resetResetForm,
  } = useForm({ mode: 'onBlur' });

  // Redirect if already authenticated
  if (!authLoading && isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || '/dashboard';
    return <Navigate to={redirectTo} replace />;
  }

  // --- Submissions ---

  const onLogin = async (formData) => {
    setServerError('');
    setSubmitting(true);
    try {
      const user = await login(formData.email, formData.password, formData.remember);
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`, 'success');
      const redirectTo = location.state?.from?.pathname || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const status = err?.response?.status;
      const message = err?.response?.data?.message;
      if (status === 401) {
        setServerError(message || 'Invalid Credentials');
      } else if (status === 400) {
        setServerError(message || 'Please check the details you entered.');
      } else if (!err.response) {
        setServerError('Unable to reach the server. Please try again.');
      } else {
        setServerError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const onRegister = async (formData) => {
    setServerError('');
    setSubmitting(true);
    try {
      const result = await authService.register(
        formData.name,
        formData.email,
        formData.password,
        formData.course,
        formData.semester
      );
      // Auto login
      await login(formData.email, formData.password, true);
      showToast(`Welcome to Student, ${result.name}!`, 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Registration failed. Email may already exist.');
    } finally {
      setSubmitting(false);
    }
  };

  const onForgot = async (formData) => {
    setServerError('');
    setSubmitting(true);
    try {
      const res = await authService.forgotPassword(formData.email);
      setResetEmail(formData.email);
      showToast(`Reset code generated! (Demo Code: ${res.code})`, 'success');
      setMode('reset');
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Failed to request password reset.');
    } finally {
      setSubmitting(false);
    }
  };

  const onReset = async (formData) => {
    setServerError('');
    setSubmitting(true);
    try {
      await authService.resetPassword(resetEmail, formData.code, formData.newPassword);
      showToast('Password reset successful! You can now log in.', 'success');
      setMode('login');
      resetLoginForm();
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Password reset failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setServerError('');
    resetLoginForm();
    resetRegisterForm();
    resetForgotForm();
    resetResetForm();
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center px-4 relative"
      style={{ backgroundImage: `url('/images/login_bg.png')` }}
    >
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[2px]" />

      <div className="w-full max-w-md relative z-10">
        <div className="bg-white/95 rounded-3xl shadow-2xl p-8 sm:p-10 border border-white/20 backdrop-blur-md">
          {/* Logo + Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-brand-600 flex items-center justify-center mb-4 shadow-lg shadow-brand-600/30">
              <FiBookOpen className="text-white" size={30} />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Student</h1>
            <p className="text-sm text-slate-500 mt-1">
              {mode === 'login' && 'Sign in to continue your clinical training'}
              {mode === 'register' && 'Create your medical learning profile'}
              {mode === 'forgot' && 'Reset your password'}
              {mode === 'reset' && 'Create a new secure password'}
            </p>
          </div>

          {/* Error Banner */}
          {serverError && (
            <div className="mb-5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 font-semibold leading-relaxed animate-pulse">
              {serverError}
            </div>
          )}

          {/* 1. LOGIN MODE */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit(onLogin)} noValidate className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  <input
                    id="email"
                    type="email"
                    placeholder="name@student.edu"
                    className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-brand-500/30 ${
                      loginErrors.email ? 'border-red-400 focus:ring-red-500/20' : 'border-slate-200 focus:border-brand-500'
                    }`}
                    {...loginReg('email', {
                      required: 'Email is required.',
                      pattern: { value: EMAIL_PATTERN, message: 'Invalid email address format.' },
                    })}
                  />
                </div>
                {loginErrors.email && (
                  <p className="text-xs text-red-600 mt-1.5 font-medium">{loginErrors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-brand-500/30 ${
                      loginErrors.password ? 'border-red-400 focus:ring-red-500/20' : 'border-slate-200 focus:border-brand-500'
                    }`}
                    {...loginReg('password', { required: 'Password is required.' })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
                {loginErrors.password && (
                  <p className="text-xs text-red-600 mt-1.5 font-medium">{loginErrors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between text-xs font-semibold">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    {...loginReg('remember')}
                  />
                  Remember Me
                </label>
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="text-brand-600 hover:text-brand-700"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20 hover:shadow-brand-600/30 text-sm"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Login'
                )}
              </button>
            </form>
          )}

          {/* 2. REGISTER MODE */}
          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit(onRegister)} noValidate className="space-y-4">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  <input
                    id="reg-name"
                    type="text"
                    placeholder="Ananya Sharma"
                    className={`w-full pl-10 pr-3 py-2 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-brand-500/30 ${
                      registerErrors.name ? 'border-red-400' : 'border-slate-200 focus:border-brand-500'
                    }`}
                    {...registerReg('name', { required: 'Name is required.' })}
                  />
                </div>
                {registerErrors.name && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{registerErrors.name.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="ananya@student.edu"
                    className={`w-full pl-10 pr-3 py-2 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-brand-500/30 ${
                      registerErrors.email ? 'border-red-400' : 'border-slate-200 focus:border-brand-500'
                    }`}
                    {...registerReg('email', {
                      required: 'Email is required.',
                      pattern: { value: EMAIL_PATTERN, message: 'Invalid email address format.' },
                    })}
                  />
                </div>
                {registerErrors.email && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{registerErrors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="•••••••• (6+ characters)"
                    className={`w-full pl-10 pr-10 py-2 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-brand-500/30 ${
                      registerErrors.password ? 'border-red-400' : 'border-slate-200 focus:border-brand-500'
                    }`}
                    {...registerReg('password', {
                      required: 'Password is required.',
                      minLength: { value: 6, message: 'Password must be at least 6 characters.' },
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                  </button>
                </div>
                {registerErrors.password && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{registerErrors.password.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-course" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Course
                  </label>
                  <div className="relative">
                    <FiBookOpen className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <select
                      id="reg-course"
                      className="w-full pl-9 pr-2 py-2 rounded-xl border text-sm outline-none bg-white focus:ring-2 focus:ring-brand-500/30 border-slate-200 focus:border-brand-500"
                      {...registerReg('course', { required: 'Course is required.' })}
                    >
                      <option value="MBBS">MBBS</option>
                      <option value="BDS">BDS</option>
                      <option value="BAMS">BAMS</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-semester" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Semester
                  </label>
                  <div className="relative">
                    <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <select
                      id="reg-semester"
                      className="w-full pl-9 pr-2 py-2 rounded-xl border text-sm outline-none bg-white focus:ring-2 focus:ring-brand-500/30 border-slate-200 focus:border-brand-500"
                      {...registerReg('semester', { required: 'Semester is required.' })}
                    >
                      <option value="1st Semester">1st Sem</option>
                      <option value="2nd Semester">2nd Sem</option>
                      <option value="3rd Semester">3rd Sem</option>
                      <option value="4th Semester">4th Sem</option>
                      <option value="5th Semester">5th Sem</option>
                      <option value="6th Semester">6th Sem</option>
                      <option value="7th Semester">7th Sem</option>
                      <option value="8th Semester">8th Sem</option>
                      <option value="9th Semester">9th Sem</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20 hover:shadow-brand-600/30 text-sm mt-2"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Registering...
                  </>
                ) : (
                  'Register'
                )}
              </button>
            </form>
          )}

          {/* 3. FORGOT PASSWORD MODE */}
          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit(onForgot)} noValidate className="space-y-5">
              <p className="text-xs text-slate-500 leading-relaxed">
                Enter your registered student email address, and we'll generate a verification code for password reset.
              </p>
              <div>
                <label htmlFor="forgot-email" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  <input
                    id="forgot-email"
                    type="email"
                    placeholder="name@student.edu"
                    className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-brand-500/30 ${
                      forgotErrors.email ? 'border-red-400' : 'border-slate-200 focus:border-brand-500'
                    }`}
                    {...forgotReg('email', {
                      required: 'Email is required.',
                      pattern: { value: EMAIL_PATTERN, message: 'Invalid email address format.' },
                    })}
                  />
                </div>
                {forgotErrors.email && (
                  <p className="text-xs text-red-600 mt-1.5 font-medium">{forgotErrors.email.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20 text-sm"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Requesting...
                  </>
                ) : (
                  'Send Reset Code'
                )}
              </button>

              <button
                type="button"
                onClick={() => switchMode('login')}
                className="w-full border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 text-sm"
              >
                <FiArrowLeft size={16} />
                Back to Login
              </button>
            </form>
          )}

          {/* 4. RESET PASSWORD MODE */}
          {mode === 'reset' && (
            <form onSubmit={handleResetSubmit(onReset)} noValidate className="space-y-5">
              <p className="text-xs text-slate-500 leading-relaxed">
                We have sent a verification code to <strong className="text-slate-700">{resetEmail}</strong>. Please enter it below along with your new password.
              </p>

              <div>
                <label htmlFor="reset-code" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Verification Code
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  <input
                    id="reset-code"
                    type="text"
                    placeholder="Enter 6-digit code"
                    maxLength={6}
                    className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-brand-500/30 ${
                      resetErrors.code ? 'border-red-400' : 'border-slate-200 focus:border-brand-500'
                    }`}
                    {...resetReg('code', { required: 'Verification code is required.' })}
                  />
                </div>
                {resetErrors.code && (
                  <p className="text-xs text-red-600 mt-1.5 font-medium">{resetErrors.code.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="new-password" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="•••••••• (6+ characters)"
                    className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-brand-500/30 ${
                      resetErrors.newPassword ? 'border-red-400' : 'border-slate-200 focus:border-brand-500'
                    }`}
                    {...resetReg('newPassword', {
                      required: 'New password is required.',
                      minLength: { value: 6, message: 'Password must be at least 6 characters.' },
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                  </button>
                </div>
                {resetErrors.newPassword && (
                  <p className="text-xs text-red-600 mt-1.5 font-medium">{resetErrors.newPassword.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20 text-sm"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Resetting...
                  </>
                ) : (
                  'Reset Password'
                )}
              </button>

              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="w-full border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 text-sm"
              >
                <FiArrowLeft size={16} />
                Change Email
              </button>
            </form>
          )}

          {/* Footer switcher links */}
          <div className="mt-8 text-center text-xs font-semibold">
            {mode === 'login' && (
              <p className="text-slate-500">
                New student?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="text-brand-600 hover:text-brand-700 font-bold"
                >
                  Create an account
                </button>
              </p>
            )}

            {mode === 'register' && (
              <p className="text-slate-500">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-brand-600 hover:text-brand-700 font-bold"
                >
                  Sign in instead
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Demo info note */}
        {mode === 'login' && (
          <div className="text-center mt-5 text-[10px] text-white/70 font-medium">
            Demo Student: <span className="underline">ananya.sharma@student.edu</span> / <span className="underline">Student@123</span>
          </div>
        )}
      </div>
    </div>
  );
}
