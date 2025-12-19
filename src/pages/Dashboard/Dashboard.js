import React, { useEffect, useState } from "react";
import NavBar from "../../components/NavBar";
import styles from "./dashboard.module.css";
import { signOut } from "firebase/auth";
import { auth, db } from "../../firebase/firebase";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";

const Dashboard = () => {
    const navigate = useNavigate();
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
    const fetchInterviews = async () => {
        if (!auth.currentUser) return;

        try {
            const q = query(
                collection(db, "interviews"),
                where("userId", "==", auth.currentUser.uid),
                orderBy("createdAt", "desc")
            );

            const querySnapshot = await getDocs(q);
            const fetchedInterviews = querySnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));

            // Filter only interviews where reviewed is true
            const reviewedInterviews = fetchedInterviews.filter(
                (interview) => interview.reviewed === true
            );

            console.log("Reviewed Interviews:", reviewedInterviews);
            setInterviews(reviewedInterviews);
        } catch (err) {
            console.error("Failed to fetch interviews:", err);
            toast.error("Failed to fetch interviews.");
        } finally {
            setLoading(false);
        }
    };

    fetchInterviews();
}, []);


    const handleLogOut = async () => {
        try {
            await signOut(auth);
            toast.success("You have been logged out.");
            navigate("/");
        } catch (error) {
            console.error(error);
            toast.error("Failed to log out.");
        }
    };

    return (
        <div className={styles.dashboard}>
            <div className={styles.hero}>
                <div className={styles.heroLeft}>
                    <h2>
                        Get Interview-Ready with AI-Powered Practice & Feedback
                    </h2>
                    <p>
                        Practice real interview questions & get instant
                        feedback.
                    </p>
                    <button
                        className={styles.ctaBtn}
                        onClick={() => navigate("/interview")}
                    >
                        Start an Interview
                    </button>
                </div>
                <div className={styles.heroRight}>
                    <div className={styles.robot}></div>
                </div>
            </div>

            <h3 className={styles.sectionTitle}>Your Past Interviews</h3>
            {loading ? (
                <p>Loading interviews...</p>
            ) : interviews.length === 0 ? (
                <p>No past interviews found.</p>
            ) : (
                <div className={styles.cardGrid}>
                    {interviews.map((interview) => (
                        <div className={styles.card} key={interview.id}>
                            <div
                                className={`${styles.cardBadge} ${
                                    interview.interviewType === "Technical"
                                        ? styles.tech
                                        : interview.interviewType ===
                                          "Non Technical"
                                        ? styles.nontech
                                        : styles.behavioral
                                }`}
                            >
                                {interview.interviewType}
                            </div>
                            <div
                                className={`${styles.cardIcon} ${
                                    interview.interviewType === "Technical"
                                        ? styles.bgPurple
                                        : interview.interviewType ===
                                          "Non Technical"
                                        ? styles.bgBlue
                                        : styles.bgGreen
                                }`}
                            >
                                <span>💻</span>
                            </div>
                            <div className={styles.cardTitle}>
                                {interview.role} Interview
                            </div>
                            <div className={styles.cardDateScore}>
                                <span className={styles.cardDate}>
                                    {interview.createdAt?.toDate
                                        ? interview.createdAt
                                              .toDate()
                                              .toLocaleDateString()
                                        : "N/A"}
                                </span>
                                <span className={styles.cardScore}>
                                    {interview.score ?? 0}/100
                                </span>
                            </div>
                            <div className={styles.cardDesc}>
                                {interview.feedback
                                    ? interview.feedback.split("\n")[0] + "..."
                                    : "No feedback available."}
                            </div>
                            <button
                                className={styles.viewBtn}
                                onClick={() =>
                                    navigate("/feedback", {
                                        state: {
                                            feedback: interview.feedback,
                                            score: interview.score,
                                            interviewTitle: `${interview.role} (${interview.techStack})`,
                                            date: interview.createdAt?.toDate
                                                ? interview.createdAt
                                                      .toDate()
                                                      .toISOString()
                                                : new Date().toISOString(),
                                        },
                                    })
                                }
                            >
                                View Interview
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* <h3 className={styles.sectionTitle}>Pick Your Interview</h3>
            <div className={styles.cardGrid}>
                <div className={styles.card}>
                    <div className={`${styles.cardBadge} ${styles.tech}`}>
                        Technical
                    </div>
                    <div className={`${styles.cardIcon} ${styles.bgPurple}`}>
                        Y!
                    </div>
                    <div className={styles.cardTitle}>
                        Full-Stack Dev Interview
                    </div>
                    <div className={styles.cardDesc}>
                        Practice a full-stack technical interview.
                    </div>
                    <button
                        className={styles.takeBtn}
                        onClick={() => navigate("/interview")}
                    >
                        Take Interview
                    </button>
                </div>
            </div> */}

            <button className={styles.logOut} onClick={handleLogOut}>
                Sign Out
            </button>
        </div>
    );
};

export default Dashboard;
