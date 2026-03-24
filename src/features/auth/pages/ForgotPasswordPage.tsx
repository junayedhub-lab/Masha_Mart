import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const { resetPassword } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { toast.error('Please enter your email'); return; }
    const { error } = await resetPassword(email);
    if (error) { toast.error(error); return; }
    setSent(true);
    toast.success('Reset link sent!');
  };

  return (
    <div className="auth-page">
      <motion.div className="auth-container" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
        <div className="auth-header">
          <div className="auth-logo">🔑</div>
          <h1 className="auth-title">{sent ? 'Check Your Email' : 'Forgot Password'}</h1>
          <p className="auth-subtitle">
            {sent ? `We've sent a reset link to ${email}` : 'Enter your email to receive a password reset link'}
          </p>
        </div>

        {!sent ? (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <div className="auth-input-wrap">
                <Mail size={18} className="auth-input-icon" />
                <input type="email" className="input auth-input" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-lg">
              <Send size={18} /> Send Reset Link
            </button>
          </form>
        ) : (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>📬</div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
              Didn't receive the email? Check your spam folder or try again.
            </p>
            <button className="btn btn-secondary btn-full" onClick={() => setSent(false)}>
              Try Another Email
            </button>
          </div>
        )}

        <p className="auth-footer">
          <Link to="/login" className="auth-footer-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <ArrowLeft size={16} /> Back to Login
          </Link>
        </p>
      </motion.div>
      <style>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: linear-gradient(135deg, #fce4ec 0%, #f3e5f5 50%, #e8eaf6 100%);
        }
        .auth-container {
          width: 100%;
          max-width: 420px;
          background: var(--surface);
          border-radius: var(--radius-xl);
          padding: 40px 32px;
          box-shadow: var(--shadow-xl);
        }
        .auth-header {
          text-align: center;
          margin-bottom: 32px;
        }
        .auth-logo {
          font-size: 48px;
          margin-bottom: 16px;
        }
        .auth-title {
          font-size: 26px;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 8px;
        }
        .auth-subtitle {
          font-size: 14px;
          color: var(--text-secondary);
        }
        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .auth-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .auth-input-icon {
          position: absolute;
          left: 14px;
          color: var(--text-muted);
          pointer-events: none;
        }
        .auth-input {
          padding-left: 42px;
        }
        .auth-footer {
          text-align: center;
          margin-top: 24px;
          font-size: 14px;
          color: var(--text-secondary);
        }
        .auth-footer-link {
          color: var(--primary);
          font-weight: 600;
        }
        @media (max-width: 640px) {
          .auth-page {
            padding: 16px;
          }
          .auth-container {
            padding: 32px 24px;
            border-radius: var(--radius-lg);
          }
          .auth-title {
            font-size: 22px;
          }
        }
        @media (max-width: 400px) {
          .auth-container {
            padding: 24px 20px;
          }
        }
      `}</style>
    </div>
  );
}
