import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, BookOpen, Clock, FileText, CheckCircle, Award, ShieldAlert, AlertCircle, Edit, Trash2, ExternalLink, MessageSquare } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api, { API_BASE_URL } from '../services/api';

const TeacherDashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', deadline: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Review Modal state
  const [activeSubmission, setActiveSubmission] = useState(null);
  const [gradingForm, setGradingForm] = useState({ marks: '', feedback: '' });
  const [gradingSubmit, setGradingSubmit] = useState(false);

  const { addToast } = useToast();
  const teacherName = localStorage.getItem('name') || 'Teacher';

  const loadData = async () => {
    try {
      const [assignRes, subRes] = await Promise.all([
        api.get('/assignments'),
        api.get('/submissions')
      ]);
      setAssignments(assignRes.data);
      setSubmissions(subRes.data);
    } catch (err) {
      addToast('Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [addToast]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const createAssignment = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.deadline) {
      addToast('All assignment fields are required', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/assignments', form);
      setAssignments((prev) => [res.data, ...prev]);
      setForm({ title: '', description: '', deadline: '' });
      addToast('Assignment created successfully!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create assignment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAssignment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this assignment? Students will lose submissions.')) return;
    try {
      await api.delete(`/assignments/${id}`);
      setAssignments((prev) => prev.filter((a) => a._id !== id));
      addToast('Assignment deleted successfully', 'success');
    } catch (err) {
      addToast('Failed to delete assignment. It might have active submissions.', 'error');
    }
  };

  const handleOpenGrading = (sub) => {
    setActiveSubmission(sub);
    setGradingForm({
      marks: sub.marks !== null ? sub.marks : '',
      feedback: sub.feedback || ''
    });
  };

  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    const marksNum = Number(gradingForm.marks);
    if (gradingForm.marks === '' || isNaN(marksNum) || marksNum < 0 || marksNum > 100) {
      addToast('Please enter valid marks between 0 and 100', 'warning');
      return;
    }
    setGradingSubmit(true);
    try {
      const res = await api.put(`/submissions/${activeSubmission._id}/review`, {
        marks: marksNum,
        feedback: gradingForm.feedback
      });

      // Update submissions state locally
      setSubmissions((prev) =>
        prev.map((sub) => (sub._id === activeSubmission._id ? { ...sub, status: 'Reviewed', marks: res.data.marks, feedback: res.data.feedback } : sub))
      );

      addToast(`Successfully graded ${activeSubmission.student?.name}'s submission.`, 'success');
      setActiveSubmission(null);
    } catch (err) {
      addToast('Failed to save grades.', 'error');
    } finally {
      setGradingSubmit(false);
    }
  };

  // Stats
  const totalAssignCount = assignments.length;
  const totalSubCount = submissions.length;
  const gradedCount = submissions.filter((s) => s.status === 'Reviewed').length;
  const pendingReviewCount = submissions.filter((s) => s.status !== 'Reviewed').length;

  return (
    <div className="container py-4">
      {loading ? (
        <div className="row g-4">
          <div className="col-12"><div className="skeleton skeleton-card" style={{ height: '180px' }}></div></div>
          <div className="col-md-6"><div className="skeleton skeleton-card" style={{ height: '350px' }}></div></div>
          <div className="col-md-6"><div className="skeleton skeleton-card" style={{ height: '350px' }}></div></div>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          {/* Welcome Panel */}
          <div className="glass-panel p-4 text-white d-flex align-items-center justify-content-between position-relative overflow-hidden mb-4" style={{ background: 'var(--accent-gradient)', minHeight: '140px' }}>
            <div style={{ zIndex: 2 }}>
              <span className="badge bg-white text-purple mb-2 py-2 px-3 rounded-pill font-weight-bold text-dark">Teacher Dashboard</span>
              <h2 className="font-weight-bold mb-1">Hello, Prof. {teacherName}</h2>
              <p className="mb-0 text-white-50">You have {pendingReviewCount} submissions waiting for review and grading.</p>
            </div>
            <div className="position-absolute opacity-10" style={{ right: '-20px', bottom: '-40px', transform: 'rotate(-10deg)', pointerEvents: 'none' }}>
              <ShieldAlert size={200} />
            </div>
          </div>

          {/* Stats Bar */}
          <div className="stats-grid mb-4">
            <div className="glass-panel stats-card bg-white dark-bg-adjust">
              <div className="stats-icon-wrapper" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#6366f1' }}>
                <BookOpen size={24} />
              </div>
              <div className="stats-info">
                <h3>{totalAssignCount}</h3>
                <p>Assignments</p>
              </div>
            </div>

            <div className="glass-panel stats-card bg-white dark-bg-adjust">
              <div className="stats-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                <FileText size={24} />
              </div>
              <div className="stats-info">
                <h3>{totalSubCount}</h3>
                <p>Submissions</p>
              </div>
            </div>

            <div className="glass-panel stats-card bg-white dark-bg-adjust">
              <div className="stats-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                <CheckCircle size={24} />
              </div>
              <div className="stats-info">
                <h3>{gradedCount}</h3>
                <p>Graded</p>
              </div>
            </div>

            <div className="glass-panel stats-card bg-white dark-bg-adjust">
              <div className="stats-icon-wrapper" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}>
                <Clock size={24} />
              </div>
              <div className="stats-info">
                <h3>{pendingReviewCount}</h3>
                <p>Pending Review</p>
              </div>
            </div>
          </div>

          {/* Core Content Grid */}
          <div className="row g-4">
            {/* Left Column: Create Assignment & Assignments list */}
            <div className="col-lg-6">
              {/* Create Assignment */}
              <div className="glass-panel p-4 bg-white dark-bg-adjust mb-4">
                <h4 className="font-weight-bold mb-3 d-flex align-items-center gap-2">
                  <Plus className="text-primary" size={20} /> Create Assignment
                </h4>
                <form onSubmit={createAssignment}>
                  <div className="mb-3">
                    <label className="form-label font-weight-bold small">Assignment Title</label>
                    <input
                      type="text"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Database Systems Midterm"
                      className="form-input-premium"
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label font-weight-bold small">Description / Instructions</label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Specify deliverables and submission rules..."
                      className="form-input-premium"
                      rows="3"
                      required
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label font-weight-bold small">Deadline Date & Time</label>
                    <input
                      type="datetime-local"
                      name="deadline"
                      value={form.deadline}
                      onChange={handleChange}
                      className="form-input-premium"
                      required
                    />
                  </div>
                  <button type="submit" disabled={submitting} className="btn-premium w-100 justify-content-center">
                    {submitting ? 'Creating...' : 'Publish Assignment'}
                  </button>
                </form>
              </div>

              {/* Published Assignments list */}
              <div className="glass-panel p-4 bg-white dark-bg-adjust">
                <h4 className="font-weight-bold mb-3">Published Assignments</h4>
                {assignments.length === 0 ? (
                  <p className="text-secondary small mb-0">No assignments created yet.</p>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {assignments.map((assignment) => (
                      <div key={assignment._id} className="p-3 border rounded-3 d-flex justify-content-between align-items-start bg-light">
                        <div>
                          <h6 className="font-weight-bold mb-1">{assignment.title}</h6>
                          <p className="text-secondary small mb-2 text-truncate-2">{assignment.description}</p>
                          <span className="text-secondary small d-flex align-items-center gap-1" style={{ fontSize: '11px' }}>
                            <Clock size={12} /> Deadline: {new Date(assignment.deadline).toLocaleString()}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteAssignment(assignment._id)}
                          className="btn btn-outline-danger btn-sm p-2 rounded-3 border-0"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Submissions to grade */}
            <div className="col-lg-6">
              <div className="glass-panel p-4 bg-white dark-bg-adjust h-100">
                <h4 className="font-weight-bold mb-3">Student Submissions</h4>
                {submissions.length === 0 ? (
                  <p className="text-secondary small mb-0 text-center py-5">No submissions submitted yet.</p>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {submissions.map((submission) => {
                      const isGraded = submission.status === 'Reviewed';
                      return (
                        <div key={submission._id} className="p-3 border rounded-3 bg-light">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div>
                              <span className={`badge-custom ${isGraded ? 'bg-success text-white' : 'bg-warning text-dark'}`}>
                                {submission.status}
                              </span>
                              <h6 className="font-weight-bold mt-2 mb-1">{submission.assignment?.title}</h6>
                              <span className="text-secondary small d-block">Student: {submission.student?.name}</span>
                            </div>
                            {isGraded ? (
                              <div className="text-end">
                                <span className="small text-secondary d-block">Score</span>
                                <span className="font-weight-bold text-success fs-5">{submission.marks} / 100</span>
                              </div>
                            ) : (
                              <span className="small text-danger d-flex align-items-center gap-1 font-weight-bold">
                                <AlertCircle size={14} /> Ungraded
                              </span>
                            )}
                          </div>

                          <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                            <div className="d-flex gap-2">
                              {submission.fileUrl && (
                                <a
                                  href={`${API_BASE_URL}${submission.fileUrl}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1 rounded-3"
                                >
                                  <FileText size={12} /> File <ExternalLink size={10} />
                                </a>
                              )}
                              {submission.githubLink && (
                                <a
                                  href={submission.githubLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1 rounded-3"
                                >
                                  <ExternalLink size={12} /> GitHub Link
                                </a>
                              )}
                            </div>
                            <button
                              onClick={() => handleOpenGrading(submission)}
                              className="btn btn-primary btn-sm rounded-3 px-3 py-2 d-flex align-items-center gap-1"
                            >
                              <Edit size={12} /> {isGraded ? 'Edit Grade' : 'Grade Submission'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Grading Form Modal */}
          <AnimatePresence>
            {activeSubmission && (
              <div className="modal d-block" tabIndex="-1" style={{ background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)', zIndex: 1050 }}>
                <div className="modal-dialog modal-dialog-centered">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="modal-content glass-panel p-4 shadow-lg border-0 bg-white"
                  >
                    <div className="modal-header border-0 d-flex justify-content-between align-items-center p-0 mb-3">
                      <h5 className="font-weight-bold mb-0">Grade Assignment Submission</h5>
                      <button
                        type="button"
                        onClick={() => setActiveSubmission(null)}
                        className="btn btn-link p-0 text-secondary"
                        style={{ border: 'none', background: 'none' }}
                      >
                        <AlertCircle size={20} />
                      </button>
                    </div>

                    <div className="mb-3 p-3 bg-light rounded-3">
                      <h6 className="font-weight-bold mb-1">{activeSubmission.assignment?.title}</h6>
                      <span className="text-secondary small d-block">Submitted by: {activeSubmission.student?.name}</span>
                      {activeSubmission.fileUrl && (
                        <a
                          href={`${API_BASE_URL}${activeSubmission.fileUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-link p-0 small text-decoration-none mt-1 d-inline-flex align-items-center gap-1"
                        >
                          <FileText size={14} /> Open student file
                        </a>
                      )}
                    </div>

                    <form onSubmit={handleGradeSubmit}>
                      <div className="mb-3">
                        <label className="form-label font-weight-bold small">Marks Obtained (0 - 100)</label>
                        <input
                          type="number"
                          value={gradingForm.marks}
                          onChange={(e) => setGradingForm({ ...gradingForm, marks: e.target.value })}
                          placeholder="e.g. 85"
                          min="0"
                          max="100"
                          className="form-input-premium"
                          required
                        />
                      </div>

                      <div className="mb-4">
                        <label className="form-label font-weight-bold small">Feedback / Review Comments</label>
                        <textarea
                          value={gradingForm.feedback}
                          onChange={(e) => setGradingForm({ ...gradingForm, feedback: e.target.value })}
                          placeholder="Provide constructive feedback for the student..."
                          className="form-input-premium"
                          rows="4"
                        ></textarea>
                      </div>

                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveSubmission(null)}
                          className="btn btn-outline-secondary w-100 rounded-3"
                        >
                          Close
                        </button>
                        <button type="submit" disabled={gradingSubmit} className="btn btn-primary w-100 rounded-3">
                          {gradingSubmit ? 'Saving...' : 'Publish Grade'}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                </div>
              </div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};

export default TeacherDashboard;
