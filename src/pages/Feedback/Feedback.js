import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./feedback.css";

const Feedback = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const { feedback, score, interviewTitle, date } = location.state || {};

    const displayScore = score ?? 0;
    const displayDate = date
        ? new Date(date).toLocaleString()
        : new Date().toLocaleString();
    const displayTitle = interviewTitle ?? "Interview";

    // Split feedback into paragraphs by double newlines
    const paragraphs = feedback ? feedback.split(/\n\s*\n/) : [];

    return (
        <div className="feedback-page">
            <div className="feedback-header">
                <div className="logo">HireReady</div>
                <div className="profile-pic"></div>
            </div>

            <div className="feedback-card">
                <h1>
                    Feedback on the Interview –<br />
                    {displayTitle}
                </h1>

                <div className="feedback-meta">
                    <span className="meta-score">
                        <span>⭐</span> Overall Impression:{" "}
                        <b>{displayScore}/100</b>
                    </span>
                    <span className="meta-date">{displayDate}</span>
                </div>

                <hr className="divider" />

                <div className="feedback-summary">
                    {paragraphs.length > 0
                        ? paragraphs.map((p, i) => <p key={i}>{p}</p>)
                        : "No feedback available."}
                </div>

                <div className="final-verdict">
                    <span className="verdict-label">Final Verdict: </span>
                    <span
                        className={`verdict-badge ${
                            displayScore >= 60 ? "pass" : "fail"
                        }`}
                    >
                        {displayScore >= 60 ? "Recommended" : "Not Recommended"}
                    </span>
                </div>

                <div className="feedback-actions">
                    <button
                        className="back-btn"
                        onClick={() => navigate("/dashboard")}
                    >
                        Back to dashboard
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Feedback;
