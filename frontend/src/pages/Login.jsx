import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, LogIn, GitBranch, Globe, ShieldCheck } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const Login = () => {
  const [form, setForm] = useState({
    email: localStorage.getItem('remember_email') || '',
    password: ''
  });
  const [rememberMe, setRememberMe] = useState(!!localStorage.getItem('remember_email'));
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      addToast('Please enter both email and password', 'warning');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      
      // Save credentials if Remember Me is checked
      if (rememberMe) {
        localStorage.setItem('remember_email', form.email);
      } else {
        localStorage.removeItem('remember_email');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.user.role);
      localStorage.setItem('name', data.user.name);

      addToast(`Welcome back, ${data.user.name}!`, 'success');
      
      // Mock OTP Verification Step (UI Showcase)
      setShowOtpModal(true);
    } catch (err) {
      addToast(err.response?.data?.message || 'Login failed. Please check your credentials.', 'error');
      setLoading(false);
    }
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      addToast('Please enter a valid 6-digit verification code', 'warning');
      return;
    }
    addToast('OTP Verified Successfully!', 'success');
    setShowOtpModal(false);
    
    // Redirect based on role
    const role = localStorage.getItem('role');
    navigate(role === 'teacher' ? '/teacher' : '/student');
  };

  return (
    <div className="row justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <div className="col-md-5">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, cubicBezier: [0.16, 1, 0.3, 1] }}
          className="glass-panel p-4 p-md-5"
        >
          <div className="text-center mb-4">
            <h3 className="font-weight-bold text-gradient mb-1">Welcome Back</h3>
            <p className="text-secondary small">Access your assignment dashboard portal</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label font-weight-bold small">Email Address</label>
              <div className="position-relative">
                <span className="position-absolute translate-middle-y text-secondary" style={{ left: '14px', top: '50%' }}>
                  <Mail size={18} />
                </span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@university.edu"
                  className="form-input-premium"
                  style={{ paddingLeft: '44px' }}
                  required
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label font-weight-bold small">Password</label>
              <div className="position-relative">
                <span className="position-absolute translate-middle-y text-secondary" style={{ left: '14px', top: '50%' }}>
                  <Lock size={18} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="form-input-premium"
                  style={{ paddingLeft: '44px', paddingRight: '44px' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="btn btn-link position-absolute end-0 top-50 translate-middle-y p-2 text-secondary"
                  style={{ border: 'none', background: 'none' }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="form-check">
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="form-check-input"
                />
                <label htmlFor="rememberMe" className="form-check-label small text-secondary">
                  Remember me
                </label>
              </div>
              <button
                type="button"
                onClick={() => addToast('Password reset link sent to your registered email.', 'info')}
                className="btn btn-link text-primary p-0 small text-decoration-none"
                style={{ border: 'none', background: 'none' }}
              >
                Forgot Password?
              </button>
            </div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <button
                disabled={loading}
                type="submit"
                className="btn-premium w-100 justify-content-center py-3 mb-3"
              >
                {loading ? (
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                ) : (
                  <>
                    <LogIn size={18} /> Login
                  </>
                )}
              </button>
            </motion.div>
          </form>

          <div className="text-center my-3 text-secondary small position-relative">
            <span className="bg-white px-2 dark-bg-adjust">Or continue with</span>
          </div>

          <div className="row g-2 mb-4">
            <div className="col-6">
              <button
                onClick={() => addToast('Google Social Login is currently in preview mode', 'info')}
                className="btn btn-outline-light w-100 py-2 d-flex align-items-center justify-content-center gap-2 rounded-3 text-dark border"
                style={{ background: 'rgba(255,255,255,0.7)' }}
              >
                <Globe size={18} className="text-danger" /> Google
              </button>
            </div>
            <div className="col-6">
              <button
                onClick={() => addToast('GitHub Social Login is currently in preview mode', 'info')}
                className="btn btn-outline-light w-100 py-2 d-flex align-items-center justify-content-center gap-2 rounded-3 text-dark border"
                style={{ background: 'rgba(255,255,255,0.7)' }}
              >
                <GitBranch size={18} /> GitHub
              </button>
            </div>
          </div>

          <p className="text-center text-secondary small mb-0">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary text-decoration-none font-weight-bold">
              Sign up
            </Link>
          </p>
        </motion.div>
      </div>

      {/* OTP Verification Modal (UI Component Showcase) */}
      <AnimatePresence>
        {showOtpModal && (
          <div
            className="modal d-block"
            tabIndex="-1"
            style={{ background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)', zIndex: 1050 }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="modal-content glass-panel p-4 shadow-lg border-0"
              >
                <div className="modal-header border-0 d-flex flex-column align-items-center text-center p-0 mb-3">
                  <div
                    className="p-3 bg-light rounded-circle text-primary mb-3 d-flex align-items-center justify-content-center"
                    style={{ width: '60px', height: '60px' }}
                  >
                    <ShieldCheck size={28} />
                  </div>
                  <h4 className="font-weight-bold">Security Verification</h4>
                  <p className="text-secondary small mb-0">
                    A mock 6-digit OTP code has been generated. Enter any 6 digits to verify.
                  </p>
                </div>

                <form onSubmit={handleVerifyOtp}>
                  <div className="mb-4">
                    <input
                      type="text"
                      maxLength="6"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="0 0 0 0 0 0"
                      className="form-control text-center font-weight-bold py-3 fs-4 rounded-3 letter-spacing-wide"
                      style={{ letterSpacing: '0.6rem' }}
                      required
                    />
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowOtpModal(false);
                        setLoading(false);
                      }}
                      className="btn btn-outline-secondary w-100 rounded-3"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary w-100 rounded-3">
                      Verify & Proceed
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Login;
