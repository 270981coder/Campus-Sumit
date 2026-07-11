import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, UserCheck, Globe, GitBranch } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, text: 'Weak', color: 'bg-danger' });
  const [loading, setLoading] = useState(false);

  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Real-time password strength check
  useEffect(() => {
    const password = form.password;
    if (!password) {
      setPasswordStrength({ score: 0, text: 'Empty', color: 'bg-secondary' });
      return;
    }
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    let text = 'Weak';
    let color = 'bg-danger';
    if (score >= 4) {
      text = 'Strong';
      color = 'bg-success';
    } else if (score >= 2) {
      text = 'Medium';
      color = 'bg-warning';
    }

    setPasswordStrength({ score, text, color });
  }, [form.password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      addToast('All fields are required', 'warning');
      return;
    }
    if (form.password.length < 6) {
      addToast('Password must be at least 6 characters long', 'warning');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.user.role);
      localStorage.setItem('name', data.user.name);

      addToast(`Account created successfully! Welcome, ${data.user.name}!`, 'success');
      navigate(data.user.role === 'teacher' ? '/teacher' : '/student');
    } catch (err) {
      addToast(err.response?.data?.message || 'Registration failed. Email might already exist.', 'error');
    } finally {
      setLoading(false);
    }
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
            <h3 className="font-weight-bold text-gradient mb-1">Create Account</h3>
            <p className="text-secondary small">Get started by setting up your submission profile</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label font-weight-bold small">Full Name</label>
              <div className="position-relative">
                <span className="position-absolute translate-middle-y text-secondary" style={{ left: '14px', top: '50%' }}>
                  <User size={18} />
                </span>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="form-input-premium"
                  style={{ paddingLeft: '44px' }}
                  required
                />
              </div>
            </div>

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
                  placeholder="john.doe@university.edu"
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
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="form-input-premium"
                  style={{ paddingLeft: '44px' }}
                  required
                />
              </div>
              
              {/* Password Strength Indicator */}
              {form.password && (
                <div>
                  <div className="strength-meter-bar">
                    <div
                      className={`strength-meter-fill ${passwordStrength.color}`}
                      style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                    ></div>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mt-1">
                    <span className="text-secondary small">Password Strength:</span>
                    <span className="font-weight-bold small text-dark dark-text-adjust">
                      {passwordStrength.text}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="mb-4">
              <label className="form-label font-weight-bold small">Choose Role</label>
              <div className="position-relative">
                <span className="position-absolute translate-middle-y text-secondary" style={{ left: '14px', top: '50%' }}>
                  <UserCheck size={18} />
                </span>
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="form-input-premium"
                  style={{ paddingLeft: '44px', appearance: 'none', WebkitAppearance: 'none' }}
                >
                  <option value="student">Student Account</option>
                  <option value="teacher">Teacher Account</option>
                </select>
              </div>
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
                  'Create Account'
                )}
              </button>
            </motion.div>
          </form>

          <div className="text-center my-3 text-secondary small position-relative">
            <span className="bg-white px-2 dark-bg-adjust">Or sign up with</span>
          </div>

          <div className="row g-2 mb-4">
            <div className="col-6">
              <button
                onClick={() => addToast('Google Social Sign Up is currently in preview mode', 'info')}
                className="btn btn-outline-light w-100 py-2 d-flex align-items-center justify-content-center gap-2 rounded-3 text-dark border"
                style={{ background: 'rgba(255,255,255,0.7)' }}
              >
                <Globe size={18} className="text-danger" /> Google
              </button>
            </div>
            <div className="col-6">
              <button
                onClick={() => addToast('GitHub Social Sign Up is currently in preview mode', 'info')}
                className="btn btn-outline-light w-100 py-2 d-flex align-items-center justify-content-center gap-2 rounded-3 text-dark border"
                style={{ background: 'rgba(255,255,255,0.7)' }}
              >
                <GitBranch size={18} /> GitHub
              </button>
            </div>
          </div>

          <p className="text-center text-secondary small mb-0">
            Already have an account?{' '}
            <Link to="/login" className="text-primary text-decoration-none font-weight-bold">
              Log in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
