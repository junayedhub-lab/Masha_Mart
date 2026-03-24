import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { appConfig } from '../../../config/appConfig';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const { signUp, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (password.length < appConfig.auth.min_password_length) {
      toast.error(`Password must be at least ${appConfig.auth.min_password_length} characters`);
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    const { error } = await signUp(email, password, fullName);
    if (error) {
      toast.error(error);
    } else {
      toast.success('Account created! You can now sign in.');
      navigate('/home');
    }
  };

  return (
    <div className="auth-page">
      <motion.div
        className="auth-container"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="auth-header text-center">
          <Link to="/home" className="inline-block mb-4 sm:mb-6 group">
            <img 
              src="/logo.png" 
              alt="Masha Mart" 
              className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-3xl shadow-xl transition-transform duration-500 group-hover:scale-110" 
            />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">Create Account</h1>
          <p className="text-gray-500 mt-2 text-sm sm:text-base font-medium">Join <span className="text-rose-600 font-bold">{appConfig.brand.app_name}</span> community</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form space-y-5">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <label className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 block">Full Name</label>
            <div className="relative group">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-rose-500 transition-colors" />
              <input 
                type="text" 
                className="w-full pl-11 sm:pl-12 pr-4 py-3 sm:py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:bg-white focus:border-rose-500 transition-all outline-none font-medium text-sm sm:text-base" 
                placeholder="John Doe" 
                value={fullName} 
                onChange={e => setFullName(e.target.value)} 
              />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <label className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 block">Email Address</label>
            <div className="relative group">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-rose-500 transition-colors" />
              <input 
                type="email" 
                className="w-full pl-11 sm:pl-12 pr-4 py-3 sm:py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:bg-white focus:border-rose-500 transition-all outline-none font-medium text-sm sm:text-base" 
                placeholder="you@example.com" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                autoComplete="email" 
              />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <label className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 block">Create Password</label>
            <div className="relative group">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-rose-500 transition-colors" />
              <input 
                type={showPass ? 'text' : 'password'} 
                className="w-full pl-11 sm:pl-12 pr-11 sm:pr-12 py-3 sm:py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:bg-white focus:border-rose-500 transition-all outline-none font-medium text-sm sm:text-base" 
                placeholder="Min 6 characters" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
              />
              <button 
                type="button" 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-rose-500 transition-colors" 
                onClick={() => setShowPass(!showPass)}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
            <label className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 block">Confirm Password</label>
            <div className="relative group">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-rose-500 transition-colors" />
              <input 
                type="password" 
                className="w-full pl-11 sm:pl-12 pr-4 py-3 sm:py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:bg-white focus:border-rose-500 transition-all outline-none font-medium text-sm sm:text-base" 
                placeholder="Re-enter password" 
                value={confirmPassword} 
                onChange={e => setConfirmPassword(e.target.value)} 
              />
            </div>
          </motion.div>

          <motion.button 
            type="submit" 
            style={{ background: `linear-gradient(135deg, ${appConfig.theme.primary_color}, ${appConfig.theme.primary_dark})` }}
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-3.5 sm:py-4 rounded-2xl text-white font-bold shadow-xl transition-all hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
          >
            {loading ? <span className="flex items-center justify-center gap-2"><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating...</span> : <>Create Account <ArrowRight size={18} className="inline ml-2" /></>}
          </motion.button>
        </form>

        <div className="relative my-8 text-center">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
            <span className="relative px-4 text-sm font-bold text-gray-400 bg-white">OR CONTINUE WITH</span>
        </div>

        {appConfig.auth.google_oauth && (
          <button 
            className="w-full flex items-center justify-center gap-3 py-3.5 sm:py-4 border-2 border-gray-100 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-200 transition-all active:scale-95 text-sm sm:text-base" 
            onClick={() => useAuthStore.getState().signInWithGoogle()}
          >
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09a7.17 7.17 0 010-4.17V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Sign up with Google
          </button>
        )}

        <p className="mt-8 text-center text-gray-500 font-medium">
          Already have an account? <Link to="/login" className="text-rose-600 font-extrabold hover:underline ml-1">Sign In</Link>
        </p>
      </motion.div>

      <style>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          background: linear-gradient(135deg, #fce4ec 0%, #f3e5f5 50%, #e8eaf6 100%);
        }
        .auth-container {
          width: 100%;
          max-width: 440px;
          background: white;
          border-radius: 40px;
          padding: 60px 40px;
          box-shadow: 0 25px 50px -12px rgba(233, 30, 99, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(10px);
        }
        @media (max-width: 640px) {
          .auth-page {
            padding: 20px 16px;
          }
          .auth-container {
            padding: 40px 24px;
            border-radius: 32px;
          }
        }
        @media (max-width: 400px) {
          .auth-container {
            padding: 32px 20px;
          }
        }
      `}</style>
    </div>
  );
}
