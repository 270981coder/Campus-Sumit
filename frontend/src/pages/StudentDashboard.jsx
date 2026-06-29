import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, BookOpen, Clock, CheckCircle, FileText, Calendar, Plus, Award, AlertCircle, ArrowRight } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const StudentDashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const { addToast } = useToast();
  const studentName = localStorage.getItem('name') || 'Student';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignRes, subRes] = await Promise.all([
          api.get('/assignments'),
          api.get('/submissions/student')
        ]);
        setAssignments(assignRes.data);
        setSubmissions(subRes.data);
      } catch (err) {
        addToast('Unable to load dashboard data. Please try again.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [addToast]);

  // Statistics calculations
  const totalAssignments = assignments.length;
  const completedSubmissions = submissions.filter((sub) => sub.status === 'Submitted' || sub.status === 'Resubmitted' || sub.status === 'Reviewed');
  const completedCount = completedSubmissions.length;

  const pendingAssignments = assignments.filter((a) => {
    const hasSubmitted = submissions.some((sub) => sub.assignment?._id === a._id);
    const isFuture = new Date(a.deadline) > new Date();
    return !hasSubmitted && isFuture;
  });
  const pendingCount = pendingAssignments.length;

  const overdueAssignments = assignments.filter((a) => {
    const hasSubmitted = submissions.some((sub) => sub.assignment?._id === a._id);
    const isPast = new Date(a.deadline) < new Date();
    return !hasSubmitted && isPast;
  });
  const overdueCount = overdueAssignments.length;

  const gradedSubmissions = submissions.filter((sub) => sub.marks !== null);
  const avgMark = gradedSubmissions.length > 0
    ? (gradedSubmissions.reduce((acc, sub) => acc + sub.marks, 0) / gradedSubmissions.length).toFixed(1)
    : 'N/A';

  // Search & Filter Logic
  const filteredAssignments = assignments.filter((assignment) => {
    const matchesSearch = assignment.title.toLowerCase().includes(search.toLowerCase()) ||
      assignment.description.toLowerCase().includes(search.toLowerCase());

    const hasSubmitted = submissions.some((sub) => sub.assignment?._id === assignment._id);
    const isPast = new Date(assignment.deadline) < new Date();

    if (filter === 'completed') return matchesSearch && hasSubmitted;
    if (filter === 'pending') return matchesSearch && !hasSubmitted && !isPast;
    if (filter === 'overdue') return matchesSearch && !hasSubmitted && isPast;
    return matchesSearch;
  });

  // Simple Mini-Calendar generation
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
  const prevMonthTotalDays = new Date(currentYear, currentMonth, 0).getDate();

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const calendarDates = [];
  // Previous month buffer
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    calendarDates.push({ day: prevMonthTotalDays - i, isCurrentMonth: false });
  }
  // Current month
  for (let i = 1; i <= totalDays; i++) {
    calendarDates.push({ day: i, isCurrentMonth: true, isToday: i === today.getDate() });
  }

  // Activity feed generators
  const recentActivities = submissions.map((sub) => ({
    id: sub._id,
    type: 'submission',
    title: `Submitted ${sub.assignment?.title || 'Assignment'}`,
    time: new Date(sub.submittedAt).toLocaleDateString(),
    icon: <CheckCircle className="text-success" size={16} />
  })).concat(
    submissions.filter(sub => sub.status === 'Reviewed').map((sub) => ({
      id: `rev-${sub._id}`,
      type: 'review',
      title: `Graded: "${sub.assignment?.title}" (${sub.marks} Marks)`,
      time: new Date(sub.updatedAt).toLocaleDateString(),
      icon: <Award className="text-warning" size={16} />
    }))
  ).sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 5);

  return (
    <div className="container py-4">
      {loading ? (
        <div className="row g-4">
          <div className="col-12"><div className="skeleton skeleton-card" style={{ height: '180px' }}></div></div>
          <div className="col-md-3"><div className="skeleton skeleton-card"></div></div>
          <div className="col-md-3"><div className="skeleton skeleton-card"></div></div>
          <div className="col-md-3"><div className="skeleton skeleton-card"></div></div>
          <div className="col-md-3"><div className="skeleton skeleton-card"></div></div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Welcome Card & Profile Summary */}
          <div className="row g-4 mb-4">
            <div className="col-lg-8">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="glass-panel p-4 text-white d-flex align-items-center justify-content-between position-relative overflow-hidden"
                style={{ background: 'var(--accent-gradient)', minHeight: '160px' }}
              >
                <div style={{ zIndex: 2 }}>
                  <span className="badge bg-white text-primary mb-2 py-2 px-3 rounded-pill font-weight-bold">Student Dashboard</span>
                  <h2 className="font-weight-bold mb-1">Welcome back, {studentName}!</h2>
                  <p className="mb-0 text-white-50">You have {pendingCount} assignments pending review and submission. Keep it up!</p>
                </div>
                <div
                  className="position-absolute opacity-10"
                  style={{ right: '-20px', bottom: '-40px', transform: 'rotate(-10deg)', pointerEvents: 'none' }}
                >
                  <BookOpen size={240} />
                </div>
              </motion.div>
            </div>

            {/* Quick Actions Panel */}
            <div className="col-lg-4">
              <div className="glass-panel p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <h5 className="font-weight-bold mb-3">Quick Actions</h5>
                  <div className="d-grid gap-2">
                    <button
                      onClick={() => addToast('Search is active. Use the search bar below to filter.', 'info')}
                      className="btn btn-light border rounded-3 text-start py-2 d-flex align-items-center gap-2"
                    >
                      <Search size={16} className="text-secondary" /> Find Assignment
                    </button>
                    <button
                      onClick={() => addToast(`You have submitted ${completedCount} assignments so far!`, 'success')}
                      className="btn btn-light border rounded-3 text-start py-2 d-flex align-items-center gap-2"
                    >
                      <CheckCircle size={16} className="text-success" /> View Progress Status
                    </button>
                  </div>
                </div>
                <div className="mt-3 text-secondary small text-center">
                  Need help? Contact your course supervisor.
                </div>
              </div>
            </div>
          </div>

          {/* Statistics Grid */}
          <div className="stats-grid mb-4">
            <div className="glass-panel stats-card bg-white dark-bg-adjust">
              <div className="stats-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                <CheckCircle size={24} />
              </div>
              <div className="stats-info">
                <h3>{completedCount}</h3>
                <p>Completed</p>
              </div>
            </div>

            <div className="glass-panel stats-card bg-white dark-bg-adjust">
              <div className="stats-icon-wrapper" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#6366f1' }}>
                <Clock size={24} />
              </div>
              <div className="stats-info">
                <h3>{pendingCount}</h3>
                <p>Pending</p>
              </div>
            </div>

            <div className="glass-panel stats-card bg-white dark-bg-adjust">
              <div className="stats-icon-wrapper" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}>
                <AlertCircle size={24} />
              </div>
              <div className="stats-info">
                <h3>{overdueCount}</h3>
                <p>Overdue</p>
              </div>
            </div>

            <div className="glass-panel stats-card bg-white dark-bg-adjust">
              <div className="stats-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                <Award size={24} />
              </div>
              <div className="stats-info">
                <h3>{avgMark}</h3>
                <p>Avg Grade</p>
              </div>
            </div>
          </div>

          {/* Main Content Layout */}
          <div className="dashboard-grid">
            {/* Left Column: Assignments listing */}
            <div>
              <div className="glass-panel p-4 mb-4">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                  <h4 className="font-weight-bold mb-0">My Assignments</h4>
                  
                  {/* Search and Filters */}
                  <div className="d-flex gap-2">
                    <div className="position-relative">
                      <Search className="position-absolute text-secondary" size={16} style={{ left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search assignments..."
                        className="form-input-premium py-2 ps-5"
                        style={{ minWidth: '200px', fontSize: '14px' }}
                      />
                    </div>
                    <select
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                      className="form-input-premium py-2"
                      style={{ width: '130px', fontSize: '14px' }}
                    >
                      <option value="all">All</option>
                      <option value="completed">Completed</option>
                      <option value="pending">Pending</option>
                      <option value="overdue">Overdue</option>
                    </select>
                  </div>
                </div>

                <div className="row g-3">
                  <AnimatePresence>
                    {filteredAssignments.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="col-12 text-center py-5 text-secondary"
                      >
                        <FileText size={48} className="mb-2 text-muted" />
                        <p className="mb-0">No assignments found matching the filter criteria.</p>
                      </motion.div>
                    ) : (
                      filteredAssignments.map((assignment) => {
                        const sub = submissions.find((s) => s.assignment?._id === assignment._id);
                        const isPast = new Date(assignment.deadline) < new Date();
                        
                        let badgeClass = 'badge-custom-student';
                        let badgeText = 'Pending';
                        if (sub) {
                          badgeClass = 'bg-success text-white';
                          badgeText = sub.status;
                        } else if (isPast) {
                          badgeClass = 'bg-danger text-white';
                          badgeText = 'Overdue';
                        }

                        return (
                          <motion.div
                            key={assignment._id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="col-12"
                          >
                            <div className="glass-panel p-3 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 glass-panel-hover bg-white dark-bg-adjust">
                              <div>
                                <div className="d-flex align-items-center gap-2 mb-2">
                                  <span className={`badge-custom ${badgeClass}`}>{badgeText}</span>
                                  <span className="text-secondary small d-flex align-items-center gap-1">
                                    <Clock size={12} /> Due: {new Date(assignment.deadline).toLocaleDateString()}
                                  </span>
                                </div>
                                <h5 className="font-weight-bold mb-1">{assignment.title}</h5>
                                <p className="text-secondary small mb-0 text-truncate-2" style={{ maxWidth: '450px' }}>
                                  {assignment.description}
                                </p>
                              </div>
                              <div className="d-flex align-items-center gap-3">
                                {sub && sub.marks !== null && (
                                  <div className="text-end">
                                    <span className="text-secondary small d-block">Grade</span>
                                    <span className="font-weight-bold text-success">{sub.marks} / 100</span>
                                  </div>
                                )}
                                <Link to={`/assignments/${assignment._id}`} className="btn btn-outline-primary btn-sm rounded-3 px-3 py-2 d-flex align-items-center gap-1">
                                  View <ArrowRight size={14} />
                                </Link>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Assignment Timeline Widget */}
              <div className="glass-panel p-4">
                <h4 className="font-weight-bold mb-4">Assignment Timeline</h4>
                <div className="timeline-vertical">
                  {assignments.slice(0, 3).map((a) => (
                    <div className="timeline-item" key={a._id}>
                      <span className="text-secondary small d-block">{new Date(a.deadline).toDateString()}</span>
                      <h6 className="font-weight-bold mb-1">{a.title}</h6>
                      <p className="text-secondary small mb-0">{a.description.substring(0, 100)}...</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Mini Calendar & Activity Feed */}
            <div className="d-flex flex-column gap-4">
              {/* Mini Calendar Widget */}
              <div className="glass-panel p-4 bg-white dark-bg-adjust">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Calendar size={18} className="text-primary" />
                  <h5 className="font-weight-bold mb-0">{monthNames[currentMonth]} {currentYear}</h5>
                </div>
                <div className="calendar-mini">
                  <div className="calendar-grid-days">
                    <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
                  </div>
                  <div className="calendar-grid-dates">
                    {calendarDates.map((item, idx) => (
                      <span
                        key={idx}
                        className={`calendar-date-cell ${item.isToday ? 'today' : ''} ${!item.isCurrentMonth ? 'text-white-50 opacity-25' : ''}`}
                      >
                        {item.day}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Activity Widget */}
              <div className="glass-panel p-4">
                <h5 className="font-weight-bold mb-3">Recent Activity</h5>
                {recentActivities.length === 0 ? (
                  <p className="text-secondary small mb-0 text-center py-4">No recent activity found.</p>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {recentActivities.map((act) => (
                      <div className="d-flex align-items-start gap-3" key={act.id}>
                        <div className="p-2 rounded-circle bg-light d-flex align-items-center justify-content-center">
                          {act.icon}
                        </div>
                        <div>
                          <p className="mb-0 small font-weight-bold">{act.title}</p>
                          <span className="text-secondary small" style={{ fontSize: '11px' }}>{act.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* User Profile Card */}
              <div className="glass-panel p-4 text-center bg-white dark-bg-adjust">
                <div className="position-relative d-inline-block mb-3">
                  <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center font-weight-bold fs-4 shadow-sm" style={{ width: '70px', height: '70px' }}>
                    {studentName.charAt(0)}
                  </div>
                </div>
                <h5 className="font-weight-bold mb-1">{studentName}</h5>
                <span className="badge bg-light text-secondary rounded-pill border small">Student Account</span>
                <hr />
                <div className="row text-center g-2">
                  <div className="col-6">
                    <span className="text-secondary small d-block">Submissions</span>
                    <span className="font-weight-bold fs-5">{completedCount}</span>
                  </div>
                  <div className="col-6">
                    <span className="text-secondary small d-block">Average Mark</span>
                    <span className="font-weight-bold fs-5 text-success">{avgMark}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default StudentDashboard;
