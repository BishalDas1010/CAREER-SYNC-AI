import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { ToastVariant } from '../hooks/useToast';
import { AuthSessionUser, authService } from '../services/authService';

interface AuthPageProps {
  onAuthenticated: (user: AuthSessionUser) => void;
  onShowToast: (message: string, variant?: ToastVariant) => void;
}

type AuthMode = 'login' | 'signup';

export function AuthPage({ onAuthenticated, onShowToast }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('elena.chen@careersync.dev');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});

  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrors({});
    if (nextMode === 'signup' && password === '••••••••••••') {
      setPassword('');
    }
  };

  const validate = () => {
    const nextErrors: { fullName?: string; email?: string; password?: string } = {};
    if (mode === 'signup' && !fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const user =
        mode === 'login'
          ? await authService.signIn({ email, password })
          : await authService.signUp({ fullName, email, password });

      onShowToast(
        mode === 'login'
          ? `Welcome back, ${user.name}`
          : `Account created for ${user.name}`,
        'success',
      );
      onAuthenticated(user);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoAccess = () => {
    const demoUser: AuthSessionUser = {
      id: 'demo-user-01',
      name: 'Elena Chen',
      email: 'elena.chen@careersync.dev',
    };
    onShowToast('Signed in with demo workspace profile', 'info');
    onAuthenticated(demoUser);
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) {
      onShowToast('Enter an email address to send reset instructions.', 'warning');
      return;
    }
    setIsResetting(true);
    await authService.requestPasswordReset(resetEmail);
    setIsResetting(false);
    setResetModalOpen(false);
    setResetEmail('');
    onShowToast('Password reset link sent (demo preview)', 'success');
  };

  const highlights = [
    'Upload PDF resumes and TXT job descriptions side by side',
    'Inspect ATS match scores, keyword coverage, and experience gaps',
    'Get AI shortlist verdicts, upskill roadmaps, and follow-up coaching',
  ];

  return (
    <div className="auth-shell">
      <div className="auth-grid">
        {/* Left Context Panel (visible on desktop, compact header on mobile) */}
        <section className="auth-brand-panel">
          <div className="brand-lockup" style={{ marginBottom: 24 }}>
            <div className="brand-mark" aria-hidden="true">
              <Sparkles size={18} />
            </div>
            <span className="brand-name" style={{ fontSize: 18 }}>
              Career-Sync-AI
            </span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(1.6rem, 3vw, 2.25rem)',
              fontWeight: 700,
              lineHeight: 1.2,
              marginBottom: 12,
            }}
          >
            Your next career opportunity starts here.
          </h1>
          <p
            style={{
              fontSize: 15,
              color: 'var(--text-secondary)',
              maxWidth: '46ch',
              marginBottom: 24,
            }}
          >
            Sign in to analyze your resume against target roles, uncover missing ATS
            keywords, and receive structured upskilling recommendations.
          </p>

          <div className="auth-highlights">
            {highlights.map((item) => (
              <div
                key={item}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  fontSize: 13.5,
                  color: 'var(--text-secondary)',
                }}
              >
                <CheckCircle2
                  size={17}
                  color="var(--success)"
                  style={{ marginTop: 2, flexShrink: 0 }}
                />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Right Auth Card */}
        <section className="card auth-card" aria-label="Authentication form">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              marginBottom: 20,
            }}
          >
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>
                {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 3 }}>
                {mode === 'login'
                  ? 'Enter your credentials to open your workspace'
                  : 'Start tracking ATS resume compatibility in seconds'}
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div
            className="segmented-control"
            role="tablist"
            aria-label="Authentication mode"
            style={{ width: '100%', marginBottom: 18, display: 'grid', gridTemplateColumns: '1fr 1fr' }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`segmented-btn${mode === 'login' ? ' active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`segmented-btn${mode === 'signup' ? ' active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              Create Account
            </button>
          </div>

          <form className="stack-md" onSubmit={handleSubmit} noValidate>
            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-fullname" className="field-label">
                  Full Name
                </label>
                <div style={{ position: 'relative' }}>
                  <User
                    size={16}
                    color="var(--text-muted)"
                    style={{
                      position: 'absolute',
                      left: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                    }}
                  />
                  <input
                    id="auth-fullname"
                    type="text"
                    className={`input-control${errors.fullName ? ' input-error' : ''}`}
                    placeholder="Elena Chen"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                    }}
                    style={{ paddingLeft: 38 }}
                  />
                </div>
                {errors.fullName && <div className="error-text">{errors.fullName}</div>}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="field-label">
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  color="var(--text-muted)"
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  className={`input-control${errors.email ? ' input-error' : ''}`}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  style={{ paddingLeft: 38 }}
                />
              </div>
              {errors.email && <div className="error-text">{errors.email}</div>}
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 6,
                }}
              >
                <label htmlFor="auth-password" className="field-label" style={{ marginBottom: 0 }}>
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetModalOpen(true);
                    }}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: 0,
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: 'var(--primary)',
                      cursor: 'pointer',
                    }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  color="var(--text-muted)"
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className={`input-control${errors.password ? ' input-error' : ''}`}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                  }}
                  style={{ paddingLeft: 38, paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 4,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 38,
                    height: 38,
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <div className="error-text">{errors.password}</div>}
            </div>

            {mode === 'login' && (
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ accentColor: 'var(--primary)', width: 16, height: 16 }}
                />
                Keep me signed in on this device
              </label>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              style={{ width: '100%' }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={17} className="spin-slow" />
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </>
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              margin: '16px 0',
              color: 'var(--text-muted)',
              fontSize: 12,
            }}
          >
            <span style={{ flex: 1, height: 1, backgroundColor: 'var(--border-hairline)' }} />
            <span>or</span>
            <span style={{ flex: 1, height: 1, backgroundColor: 'var(--border-hairline)' }} />
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleDemoAccess}
            style={{ width: '100%' }}
          >
            Continue with Demo Account
          </button>

          <p
            style={{
              fontSize: 12,
              color: 'var(--text-muted)',
              textAlign: 'center',
              marginTop: 14,
            }}
          >
            Frontend-only preview · Ready for Python backend authentication
          </p>
        </section>
      </div>

      {/* Password Reset Modal */}
      <Modal
        open={resetModalOpen}
        title="Reset Password"
        onClose={() => setResetModalOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setResetModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="reset-password-form"
              className="btn btn-primary"
              disabled={isResetting}
            >
              {isResetting ? 'Sending...' : 'Send Reset Link'}
            </button>
          </>
        }
      >
        <form id="reset-password-form" className="stack-md" onSubmit={handlePasswordReset}>
          <p>
            Enter your account email and we will simulate sending password recovery
            instructions.
          </p>
          <div>
            <label htmlFor="reset-email" className="field-label">
              Account Email
            </label>
            <input
              id="reset-email"
              type="email"
              className="input-control"
              placeholder="you@example.com"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
