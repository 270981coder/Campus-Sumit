import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, LogOut, BookOpen, User, Menu, X, ShieldAlert } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const name = localStorage.getItem('name') || 'User';

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const logout = () => {
    localStorage.clear();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar-floating">
      <div className="container d-flex justify-content-between align-items-center py-2 px-3">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <BookOpen className="text-primary" size={24} />
          <span className="font-weight-bold text-gradient">Submitify</span>
        </Link>

        {/* Desktop Links */}
        <div className="d-none d-lg-flex align-items-center gap-4">
          <ul className="navbar-nav d-flex flex-row align-items-center gap-3 mb-0 list-unstyled">
            {!token && (
              <>
                <li className="nav-item">
                  <Link
                    className={`nav-link px-3 py-2 rounded-3 transition ${
                      isActive('/login') ? 'text-primary font-weight-bold' : ''
                    }`}
                    to="/login"
                  >
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-primary px-3 rounded-3" to="/register">
                    Register
                  </Link>
                </li>
              </>
            )}
            {token && (
              <>
                {role === 'student' && (
                  <li className="nav-item">
                    <Link
                      className={`nav-link px-3 py-2 rounded-3 transition d-flex align-items-center gap-1 ${
                        isActive('/student') ? 'text-primary font-weight-bold' : ''
                      }`}
                      to="/student"
                    >
                      <User size={16} /> Student Dashboard
                    </Link>
                  </li>
                )}
                {role === 'teacher' && (
                  <li className="nav-item">
                    <Link
                      className={`nav-link px-3 py-2 rounded-3 transition d-flex align-items-center gap-1 ${
                        isActive('/teacher') ? 'text-primary font-weight-bold' : ''
                      }`}
                      to="/teacher"
                    >
                      <ShieldAlert size={16} /> Teacher Dashboard
                    </Link>
                  </li>
                )}
                <li className="nav-item ms-2">
                  <button
                    className="btn btn-outline-danger btn-sm rounded-3 d-flex align-items-center gap-1 px-3 py-2"
                    onClick={logout}
                  >
                    <LogOut size={14} /> Logout
                  </button>
                </li>
              </>
            )}
          </ul>

          {/* Theme Toggler */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={toggleTheme}
            className="btn btn-light rounded-circle p-2 d-flex align-items-center justify-content-center shadow-sm"
            style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.8)', border: '1px solid var(--border)' }}
          >
            {theme === 'light' ? <Moon size={18} className="text-dark" /> : <Sun size={18} className="text-warning" />}
          </motion.button>
        </div>

        {/* Mobile Toggle & Theme button */}
        <div className="d-flex d-lg-none align-items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={toggleTheme}
            className="btn btn-light rounded-circle p-2 d-flex align-items-center justify-content-center"
            style={{ width: '36px', height: '36px', background: 'rgba(255,255,255,0.8)', border: '1px solid var(--border)' }}
          >
            {theme === 'light' ? <Moon size={16} className="text-dark" /> : <Sun size={16} className="text-warning" />}
          </motion.button>

          <button
            className="btn btn-light p-2 rounded-3"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="d-lg-none border-top px-4 py-3"
            style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)' }}
          >
            <ul className="navbar-nav list-unstyled d-flex flex-column gap-3 mb-0">
              {!token && (
                <>
                  <li>
                    <Link
                      className="nav-link py-2 rounded-3"
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="btn btn-primary w-100 rounded-3 text-center"
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Register
                    </Link>
                  </li>
                </>
              )}
              {token && (
                <>
                  {role === 'student' && (
                    <li>
                      <Link
                        className="nav-link py-2 rounded-3 d-flex align-items-center gap-2"
                        to="/student"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <User size={16} /> Student Dashboard
                      </Link>
                    </li>
                  )}
                  {role === 'teacher' && (
                    <li>
                      <Link
                        className="nav-link py-2 rounded-3 d-flex align-items-center gap-2"
                        to="/teacher"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <ShieldAlert size={16} /> Teacher Dashboard
                      </Link>
                    </li>
                  )}
                  <li>
                    <button
                      className="btn btn-outline-danger w-100 rounded-3 d-flex align-items-center justify-content-center gap-2 py-2"
                      onClick={logout}
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </li>
                </>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
