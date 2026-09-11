import React, { useState, useRef, useEffect } from 'react';
import "../style/home.scss";
import { useInterview } from '../hooks/useInterview.js';
import { useNavigate, Link } from 'react-router';

const MAX_CHARS = 5000;

const Home = () => {
    const { loading, generating, generateReport, reports, reportsFetched, getReports } = useInterview();
    const [jobDescription, setJobDescription] = useState("");
    const [selfDescription, setSelfDescription] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState("");

    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    // Fetch reports once on mount if not already in context
    useEffect(() => {
        if (!reportsFetched) {
            getReports();
        }
    }, [reportsFetched, getReports]);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError("File size exceeds 5MB limit. Please upload a smaller file.");
                return;
            }
            setSelectedFile(file);
            setError("");
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError("File size exceeds 5MB limit. Please upload a smaller file.");
                return;
            }
            setSelectedFile(file);
            setError("");
        }
    };

    const handleRemoveFile = (e) => {
        e.stopPropagation();
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return "0 B";
        const k = 1024;
        const sizes = ["B", "KB", "MB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
    };

    const handleGenerateReport = async () => {
        setError("");

        if (!jobDescription.trim()) {
            setError("Please provide the target Job Description.");
            return;
        }

        if (!selectedFile && !selfDescription.trim()) {
            setError("Please upload your Resume or provide a Quick Self-Description.");
            return;
        }

        try {
            const report = await generateReport({
                jobDescription,
                selfDescription,
                resumeFile: selectedFile
            });
            if (report?._id) {
                navigate(`/interview/${report._id}`);
            }
        } catch (err) {
            setError(err.message || "Failed to generate interview strategy. Please try again.");
        }
    };

    return (
        <div className="home-page">
            {/* Page Header */}
            <header className="page-header">
                <h1>
                    Prepare With <span className="highlight">AI-Powered</span> Interview Intelligence
                </h1>
                <p>
                    Analyze job descriptions against your resume to uncover skill gaps, practice tailored questions, and receive an ATS-optimized resume.
                </p>
            </header>

            {/* Error Notification */}
            {error && (
                <div className="alert-error" style={{ width: '100%', maxWidth: '960px' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <span>{error}</span>
                </div>
            )}

            {/* Main Interactive Card */}
            <div className="interview-card">
                <div className="interview-card__body">
                    {/* Left Panel - Job Description */}
                    <div className="panel panel--left">
                        <div className="panel__header">
                            <span className="panel__icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                                </svg>
                            </span>
                            <h2>Target Job Description</h2>
                            <span className="badge badge--required">Required</span>
                        </div>

                        <textarea
                            value={jobDescription}
                            onChange={(e) => {
                                setJobDescription(e.target.value);
                                if (error) setError("");
                            }}
                            className="panel__textarea"
                            placeholder="Paste the full job description here (responsibilities, required skills, qualifications)..."
                            maxLength={MAX_CHARS}
                            disabled={generating}
                        />

                        <div className={`char-counter ${jobDescription.length >= MAX_CHARS * 0.9 ? 'char-counter--warning' : ''}`}>
                            {jobDescription.length} / {MAX_CHARS} chars
                        </div>
                    </div>

                    {/* Vertical Divider */}
                    <div className="panel-divider" />

                    {/* Right Panel - Profile & Resume */}
                    <div className="panel panel--right">
                        <div className="panel__header">
                            <span className="panel__icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                    <circle cx="12" cy="7" r="4"></circle>
                                </svg>
                            </span>
                            <h2>Your Candidate Profile</h2>
                        </div>

                        {/* Upload Resume Section */}
                        <div className="upload-section">
                            <div className="section-label">
                                <span>Upload Resume</span>
                                <span className="badge badge--best">Recommended</span>
                            </div>

                            {selectedFile ? (
                                <div className="file-preview">
                                    <div className="file-preview__info">
                                        <span className="file-icon">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                                <polyline points="14 2 14 8 20 8"></polyline>
                                                <line x1="16" y1="13" x2="8" y2="13"></line>
                                                <line x1="16" y1="17" x2="8" y2="17"></line>
                                                <polyline points="10 9 9 9 8 9"></polyline>
                                            </svg>
                                        </span>
                                        <div className="file-details">
                                            <span className="file-name">{selectedFile.name}</span>
                                            <span className="file-size">{formatFileSize(selectedFile.size)}</span>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        className="file-preview__remove"
                                        onClick={handleRemoveFile}
                                        title="Remove resume"
                                        disabled={generating}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="18" y1="6" x2="6" y2="18"></line>
                                            <line x1="6" y1="6" x2="18" y2="18"></line>
                                        </svg>
                                    </button>
                                </div>
                            ) : (
                                <label
                                    className={`dropzone ${isDragging ? 'dropzone--active' : ''}`}
                                    htmlFor="resume-upload"
                                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={handleDrop}
                                >
                                    <span className="dropzone__icon">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                            <polyline points="17 8 12 3 7 8"></polyline>
                                            <line x1="12" y1="3" x2="12" y2="15"></line>
                                        </svg>
                                    </span>
                                    <p className="dropzone__title">Click to upload or drag &amp; drop</p>
                                    <p className="dropzone__subtitle">PDF format (Max 5MB)</p>
                                    <input
                                        ref={fileInputRef}
                                        hidden
                                        type="file"
                                        id="resume-upload"
                                        name="resume"
                                        accept=".pdf"
                                        onChange={handleFileChange}
                                        disabled={generating}
                                    />
                                </label>
                            )}
                        </div>

                        {/* OR Divider */}
                        <div className="or-divider"><span>OR</span></div>

                        {/* Quick Self-Description */}
                        <div className="self-description">
                            <label className="section-label" htmlFor="selfDescription">Quick Experience Summary</label>
                            <textarea
                                value={selfDescription}
                                onChange={(e) => {
                                    setSelfDescription(e.target.value);
                                    if (error) setError("");
                                }}
                                id="selfDescription"
                                name="selfDescription"
                                className="panel__textarea panel__textarea--short"
                                placeholder="Highlight your primary stack, years of experience, and key accomplishments if you don't have a resume..."
                                disabled={generating}
                            />
                        </div>

                        {/* Info Note */}
                        <div className="info-box">
                            <span className="info-box__icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <line x1="12" y1="16" x2="12" y2="12"></line>
                                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                                </svg>
                            </span>
                            <p>Either an uploaded <strong>Resume</strong> or a <strong>Summary</strong> is used by the AI model to generate tailored interview questions.</p>
                        </div>
                    </div>
                </div>

                {/* Card Footer Action */}
                <div className="interview-card__footer">
                    <span className="footer-info">
                        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                        AI-Powered Analysis &bull; Tailored Questions &bull; Preparation Roadmap
                    </span>
                    <button
                        onClick={handleGenerateReport}
                        disabled={generating}
                        className="button primary-button button--lg"
                    >
                        {generating ? (
                            <>
                                <span className="btn-spinner" />
                                <span>Analyzing Profile with AI...</span>
                            </>
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                                </svg>
                                <span>Generate Interview Strategy</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Recent Reports Section */}
            <section className="recent-reports">
                <div className="recent-reports__header">
                    <h2>Your Recent Interview Plans</h2>
                    {reports?.length > 0 && <span>{reports.length} saved</span>}
                </div>

                {loading && !reportsFetched ? (
                    <div className="reports-grid">
                        <div className="skeleton skeleton-card" />
                        <div className="skeleton skeleton-card" />
                        <div className="skeleton skeleton-card" />
                    </div>
                ) : reports && reports.length > 0 ? (
                    <div className="reports-grid">
                        {reports.map((item) => (
                            <Link
                                to={`/interview/${item._id}`}
                                key={item._id}
                                className="report-card"
                            >
                                <div className="report-card__header">
                                    <h3>{item.title || 'Untitled Role'}</h3>
                                    <span className="report-date">
                                        {new Date(item.createdAt).toLocaleDateString(undefined, {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric'
                                        })}
                                    </span>
                                </div>
                                <div className="report-card__footer">
                                    <span className={`score-badge ${
                                        item.matchScore >= 80 ? 'score-badge--high' :
                                        item.matchScore >= 60 ? 'score-badge--mid' : 'score-badge--low'
                                    }`}>
                                        {item.matchScore}% Match
                                    </span>
                                    <span className="view-arrow">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="9 18 15 12 9 6"></polyline>
                                        </svg>
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div style={{
                        textAlign: 'center',
                        padding: '2.5rem 1rem',
                        backgroundColor: 'var(--bg-card)',
                        border: '1px dashed var(--border-subtle)',
                        borderRadius: 'var(--radius-lg)',
                        color: 'var(--text-muted)',
                        fontSize: '0.875rem'
                    }}>
                        No interview strategies generated yet. Paste a job description above to get started.
                    </div>
                )}
            </section>
        </div>
    );
};

export default Home;