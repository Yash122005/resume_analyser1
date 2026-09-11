import React, { useState, useEffect } from 'react';
import '../style/interview.scss';
import { useInterview } from '../hooks/useInterview.js';
import { useNavigate, useParams, Link } from 'react-router';

const NAV_ITEMS = [
    { 
        id: 'technical', 
        label: 'Technical Questions', 
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
            </svg>
        ) 
    },
    { 
        id: 'behavioral', 
        label: 'Behavioral Questions', 
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
        ) 
    },
    { 
        id: 'roadmap', 
        label: 'Preparation Roadmap', 
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
            </svg>
        ) 
    },
];

// ── Question Card Component ──────────────────────────────────────────────────
const QuestionCard = ({ item, index }) => {
    const [open, setOpen] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopy = (e) => {
        e.stopPropagation();
        if (item.answer) {
            navigator.clipboard.writeText(item.answer);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="q-card">
            <div className="q-card__header" onClick={() => setOpen(o => !o)}>
                <span className="q-card__index">Q{index + 1}</span>
                <p className="q-card__question">{item.question}</p>
                <span className={`q-card__chevron ${open ? 'q-card__chevron--open' : ''}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                </span>
            </div>
            {open && (
                <div className="q-card__body">
                    <div className="q-card__section">
                        <div className="section-header">
                            <span className="q-card__tag q-card__tag--intention">Interviewer's Intention</span>
                        </div>
                        <p>{item.intention}</p>
                    </div>
                    <div className="q-card__section">
                        <div className="section-header">
                            <span className="q-card__tag q-card__tag--answer">Model Response / Key Points</span>
                            <button 
                                type="button" 
                                className={`copy-btn ${copied ? 'copy-btn--copied' : ''}`}
                                onClick={handleCopy}
                            >
                                {copied ? (
                                    <>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="20 6 9 17 4 12"></polyline>
                                        </svg>
                                        <span>Copied!</span>
                                    </>
                                ) : (
                                    <>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                        </svg>
                                        <span>Copy Answer</span>
                                    </>
                                )}
                            </button>
                        </div>
                        <p>{item.answer}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

// ── Interactive Roadmap Day Component ────────────────────────────────────────
const RoadMapDay = ({ day }) => {
    const [completedTasks, setCompletedTasks] = useState({});

    const toggleTask = (index) => {
        setCompletedTasks(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    return (
        <div className="roadmap-day">
            <div className="roadmap-day__header">
                <span className="roadmap-day__badge">Day {day.day}</span>
                <h3 className="roadmap-day__focus">{day.focus}</h3>
            </div>
            <ul className="roadmap-day__tasks">
                {day.tasks?.map((task, i) => (
                    <li 
                        key={i} 
                        className={`task-item ${completedTasks[i] ? 'task-item--completed' : ''}`}
                        onClick={() => toggleTask(i)}
                    >
                        <input 
                            type="checkbox" 
                            checked={!!completedTasks[i]} 
                            onChange={() => toggleTask(i)}
                            onClick={(e) => e.stopPropagation()} 
                        />
                        <span>{task}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

// ── Main Interview Component ──────────────────────────────────────────────────
const Interview = () => {
    const [activeNav, setActiveNav] = useState('technical');
    const [downloadingPdf, setDownloadingPdf] = useState(false);
    const [pdfError, setPdfError] = useState("");
    const { report, getReportById, loading, getResumePdf } = useInterview();
    const { interviewId } = useParams();

    useEffect(() => {
        if (interviewId && (!report || report._id !== interviewId)) {
            getReportById(interviewId);
        }
    }, [interviewId, report, getReportById]);

    const handleDownloadResume = async () => {
        setDownloadingPdf(true);
        setPdfError("");
        const result = await getResumePdf(interviewId);
        setDownloadingPdf(false);
        if (!result.success) {
            setPdfError(result.error);
        }
    };

    if (loading || !report) {
        return (
            <main className="spinner-container">
                <div className="spinner" />
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Loading your personalized interview strategy...</p>
            </main>
        );
    }

    const matchScore = report.matchScore || 0;
    const scoreColorClass =
        matchScore >= 80 ? 'score-status--high' :
        matchScore >= 60 ? 'score-status--mid' : 'score-status--low';

    const scoreStrokeColor =
        matchScore >= 80 ? '#10b981' :
        matchScore >= 60 ? '#f59e0b' : '#ef4444';

    // SVG circle calculation for score gauge (radius = 45)
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (matchScore / 100) * circumference;

    return (
        <div className="interview-page">
            <div className="interview-layout">
                {/* ── Left Navigation ── */}
                <nav className="interview-nav">
                    <div className="nav-top">
                        <Link to="/" className="back-link">
                            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="19" y1="12" x2="5" y2="12"></line>
                                <polyline points="12 19 5 12 12 5"></polyline>
                            </svg>
                            <span>Back to Dashboard</span>
                        </Link>

                        <p className="interview-nav__label">Sections</p>
                        <div className="interview-nav__list">
                            {NAV_ITEMS.map(item => (
                                <button
                                    key={item.id}
                                    className={`interview-nav__item ${activeNav === item.id ? 'interview-nav__item--active' : ''}`}
                                    onClick={() => setActiveNav(item.id)}
                                >
                                    <span className="interview-nav__icon">{item.icon}</span>
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="download-section">
                        {pdfError && (
                            <p style={{ color: '#f87171', fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                                {pdfError}
                            </p>
                        )}
                        <button
                            onClick={handleDownloadResume}
                            disabled={downloadingPdf}
                            className="button primary-button"
                            title="Generate ATS-tailored resume PDF based on this strategy"
                        >
                            {downloadingPdf ? (
                                <>
                                    <span className="btn-spinner" />
                                    <span>Generating PDF...</span>
                                </>
                            ) : (
                                <>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                        <polyline points="7 10 12 15 17 10"></polyline>
                                        <line x1="12" y1="15" x2="12" y2="3"></line>
                                    </svg>
                                    <span>Download Resume</span>
                                </>
                            )}
                        </button>
                    </div>
                </nav>

                <div className="interview-divider" />

                {/* ── Center Content ── */}
                <main className="interview-content">
                    {activeNav === 'technical' && (
                        <section>
                            <div className="content-header">
                                <div className="header-left">
                                    <h2>Technical Questions</h2>
                                    <span className="role-title">{report.title || 'Target Role'}</span>
                                </div>
                                <span className="content-header__count">
                                    {report.technicalQuestions?.length || 0} questions
                                </span>
                            </div>
                            <div className="q-list">
                                {report.technicalQuestions?.map((q, i) => (
                                    <QuestionCard key={i} item={q} index={i} />
                                ))}
                            </div>
                        </section>
                    )}

                    {activeNav === 'behavioral' && (
                        <section>
                            <div className="content-header">
                                <div className="header-left">
                                    <h2>Behavioral Questions</h2>
                                    <span className="role-title">{report.title || 'Target Role'}</span>
                                </div>
                                <span className="content-header__count">
                                    {report.behavioralQuestions?.length || 0} questions
                                </span>
                            </div>
                            <div className="q-list">
                                {report.behavioralQuestions?.map((q, i) => (
                                    <QuestionCard key={i} item={q} index={i} />
                                ))}
                            </div>
                        </section>
                    )}

                    {activeNav === 'roadmap' && (
                        <section>
                            <div className="content-header">
                                <div className="header-left">
                                    <h2>Preparation Roadmap</h2>
                                    <span className="role-title">{report.title || 'Target Role'}</span>
                                </div>
                                <span className="content-header__count">
                                    {report.preparationPlan?.length || 0}-day plan
                                </span>
                            </div>
                            <div className="roadmap-list">
                                {report.preparationPlan?.map((day) => (
                                    <RoadMapDay key={day.day} day={day} />
                                ))}
                            </div>
                        </section>
                    )}
                </main>

                <div className="interview-divider" />

                {/* ── Right Sidebar ── */}
                <aside className="interview-sidebar">
                    {/* Match Score Card */}
                    <div className="sidebar-section">
                        <h3 className="sidebar-section__title">Candidate Match</h3>
                        <div className="match-score-card">
                            <div className="score-gauge">
                                <svg viewBox="0 0 100 100">
                                    <circle
                                        className="bg-ring"
                                        cx="50"
                                        cy="50"
                                        r={radius}
                                    />
                                    <circle
                                        className="progress-ring"
                                        cx="50"
                                        cy="50"
                                        r={radius}
                                        stroke={scoreStrokeColor}
                                        strokeDasharray={circumference}
                                        strokeDashoffset={strokeDashoffset}
                                    />
                                </svg>
                                <div className="score-text">
                                    <span className="score-value">{matchScore}</span>
                                    <span className="score-pct">%</span>
                                </div>
                            </div>
                            <p className={`score-status ${scoreColorClass}`}>
                                {matchScore >= 80 ? 'Strong Candidate Match' :
                                 matchScore >= 60 ? 'Moderate Fit / Review Gaps' : 'High Preparation Needed'}
                            </p>
                        </div>
                    </div>

                    {/* Skill Gaps Card */}
                    <div className="sidebar-section">
                        <h3 className="sidebar-section__title">Identified Skill Gaps</h3>
                        {report.skillGaps && report.skillGaps.length > 0 ? (
                            <div className="skill-gaps-list">
                                {report.skillGaps.map((gap, i) => (
                                    <span 
                                        key={i} 
                                        className={`skill-tag skill-tag--${gap.severity}`}
                                        title={`Severity: ${gap.severity}`}
                                    >
                                        <span className="severity-dot" />
                                        <span>{gap.skill}</span>
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                                No major skill gaps identified.
                            </p>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Interview;