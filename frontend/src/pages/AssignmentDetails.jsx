import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Link2, UploadCloud, Calendar, Clock, Award, ShieldAlert, CheckCircle, ArrowLeft, RefreshCw, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api, { API_BASE_URL } from '../services/api';

const AssignmentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [assignment, setAssignment] = useState(null);
  const [existingSubmission, setExistingSubmission] = useState(null);
  const [file, setFile] = useState(null);
  const [githubLink, setGithubLink] = useState('');
  
  // UX states
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [successSubmit, setSuccessSubmit] = useState(false);

  const loadData = async () => {
    try {
      const [assignRes, subRes] = await Promise.all([
        api.get(`/assignments/${id}`),
        api.get('/submissions/student')
      ]);
      setAssignment(assignRes.data);
      
      // Find if student has already submitted for this specific assignment
      const foundSub = subRes.data.find(sub => sub.assignment?._id === id);
      if (foundSub) {
        setExistingSubmission(foundSub);
        setGithubLink(foundSub.githubLink || '');
      }
    } catch (err) {
      addToast('Unable to load assignment details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id, addToast]);

  // Drag and drop event handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelection = (selectedFile) => {
    const allowed = ['.pdf', '.doc', '.docx'];
    const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
    
    if (!allowed.includes(ext)) {
      addToast('Only PDF, DOC, and DOCX files are allowed', 'warning');
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      addToast('File size must be smaller than 5MB', 'warning');
      return;
    }

    setFile(selectedFile);
    addToast('File selected successfully!', 'info');
  };

  const clearFile = () => {
    setFile(null);
    setUploadProgress(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file && !githubLink) {
      addToast('Please select a file or enter a GitHub link', 'warning');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('assignmentId', id);
    if (file) formData.append('file', file);
    if (githubLink) formData.append('githubLink', githubLink);

    try {
      const res = await api.post('/submissions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        }
      });

      addToast('Assignment submitted successfully!', 'success');
      setSuccessSubmit(true);
      setExistingSubmission(res.data);
      clearFile();
    } catch (err) {
      addToast(err.response?.data?.message || 'Submission failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-4 text-center">
        <div className="skeleton skeleton-card" style={{ height: '300px' }}></div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="container py-4 text-center">
        <h4>Assignment not found</h4>
        <Link to="/student" className="btn btn-primary mt-2">Back to Dashboard</Link>
      </div>
    );
  }

  const isDeadlinePassed = new Date() > new Date(assignment.deadline);

  return (
    <div className="container py-4">
      <Link to="/student" className="btn btn-light rounded-3 d-inline-flex align-items-center gap-2 mb-4 border">
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      <div className="row g-4">
        {/* Left Column: Assignment Details */}
        <div className="col-lg-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-panel p-4 bg-white dark-bg-adjust h-100"
          >
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className={`badge-custom ${isDeadlinePassed ? 'bg-danger text-white' : 'bg-success text-white'}`}>
                {isDeadlinePassed ? 'Closed' : 'Active'}
              </span>
              <span className="text-secondary small d-flex align-items-center gap-1">
                <Calendar size={12} /> Published by: {assignment.createdBy?.name || 'Instructor'}
              </span>
            </div>

            <h2 className="font-weight-bold mb-3">{assignment.title}</h2>
            <p className="text-secondary mb-4 leading-relaxed">{assignment.description}</p>

            <div className="p-3 border rounded-3 bg-light d-flex align-items-center gap-3">
              <div className="p-2 rounded-circle bg-white shadow-sm text-primary">
                <Clock size={20} />
              </div>
              <div>
                <span className="text-secondary small d-block">Deadline</span>
                <span className="font-weight-bold">{new Date(assignment.deadline).toLocaleString()}</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Upload / Submission Status */}
        <div className="col-lg-6">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-panel p-4 bg-white dark-bg-adjust h-100"
          >
            <h4 className="font-weight-bold mb-3">Your Submission</h4>

            {existingSubmission && (
              <div className="p-3 mb-4 border border-success rounded-3 bg-success bg-opacity-10 d-flex flex-column gap-2">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="small text-success font-weight-bold d-flex align-items-center gap-1">
                    <CheckCircle size={16} /> Submission Registered
                  </span>
                  <span className="badge bg-success">{existingSubmission.status}</span>
                </div>
                <div className="small text-secondary mt-1">
                  Submitted: {new Date(existingSubmission.submittedAt).toLocaleString()}
                </div>
                
                {existingSubmission.fileUrl && (
                  <div className="d-flex align-items-center gap-2 mt-2">
                    <FileText size={16} className="text-secondary" />
                    <a href={`${API_BASE_URL}${existingSubmission.fileUrl}`} target="_blank" rel="noreferrer" className="small text-primary text-decoration-none font-weight-bold">
                      View Submitted Document
                    </a>
                  </div>
                )}

                {existingSubmission.marks !== null ? (
                  <div className="mt-3 pt-3 border-top d-flex justify-content-between align-items-center">
                    <div>
                      <span className="text-secondary small d-block">Teacher Feedback:</span>
                      <span className="font-weight-bold text-dark dark-text-adjust">
                        {existingSubmission.feedback || 'No written feedback.'}
                      </span>
                    </div>
                    <div className="text-end">
                      <span className="text-secondary small d-block">Marks</span>
                      <span className="font-weight-bold text-success fs-5">{existingSubmission.marks} / 100</span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 pt-2 border-top text-secondary small d-flex align-items-center gap-1">
                    <Award size={14} /> Grading pending review.
                  </div>
                )}
              </div>
            )}

            {(!existingSubmission || (!isDeadlinePassed && existingSubmission.status !== 'Reviewed')) && (
              <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label font-weight-bold small">Document Upload (PDF, DOC, DOCX up to 5MB)</label>
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('file-input').click()}
                    className={`upload-dropzone ${dragging ? 'dragging' : ''}`}
                  >
                    <input
                      id="file-input"
                      type="file"
                      onChange={(e) => handleFileSelection(e.target.files[0])}
                      accept=".pdf,.doc,.docx"
                      className="d-none"
                    />
                    
                    {!file ? (
                      <div className="d-flex flex-column align-items-center">
                        <UploadCloud size={40} className="text-primary mb-2" />
                        <span className="font-weight-bold">Drag and drop file here</span>
                        <span className="text-secondary small">or click to browse local files</span>
                      </div>
                    ) : (
                      <div className="d-flex align-items-center justify-content-between px-3">
                        <div className="d-flex align-items-center gap-2">
                          <FileText className="text-primary" size={24} />
                          <div className="text-start">
                            <span className="font-weight-bold d-block text-truncate" style={{ maxWidth: '200px' }}>
                              {file.name}
                            </span>
                            <span className="text-secondary small">
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </span>
                          </div>
                        </div>
                        <button type="button" onClick={(e) => { e.stopPropagation(); clearFile(); }} className="btn btn-link text-danger p-1">
                          <X size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="form-label font-weight-bold small">GitHub / Drive Link (Optional)</label>
                  <div className="position-relative">
                    <span className="position-absolute translate-middle-y text-secondary" style={{ left: '14px', top: '50%' }}>
                      <Link2 size={18} />
                    </span>
                    <input
                      type="url"
                      value={githubLink}
                      onChange={(e) => setGithubLink(e.target.value)}
                      placeholder="https://github.com/username/project"
                      className="form-input-premium"
                      style={{ paddingLeft: '44px' }}
                    />
                  </div>
                </div>

                {uploading && (
                  <div>
                    <div className="progress-bar-premium">
                      <div className="progress-bar-fill" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                    <div className="d-flex justify-content-between small text-secondary mt-1">
                      <span>Uploading document...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={uploading || isDeadlinePassed}
                  className="btn-premium justify-content-center py-3"
                >
                  {uploading ? (
                    <RefreshCw className="spinner-border spinner-border-sm me-2" />
                  ) : existingSubmission ? (
                    'Resubmit Assignment'
                  ) : (
                    'Submit Assignment'
                  )}
                </button>
              </form>
            )}

            {isDeadlinePassed && !existingSubmission && (
              <div className="p-4 border rounded-3 bg-danger bg-opacity-10 text-danger text-center">
                <ShieldAlert className="mb-2" size={32} />
                <h5 className="font-weight-bold">Submission Closed</h5>
                <p className="small mb-0">The deadline for this assignment has passed and submissions are no longer accepted.</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentDetails;
