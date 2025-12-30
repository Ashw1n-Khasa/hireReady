import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../firebase/firebase";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { GoogleGenAI } from "@google/genai";
import { toast } from "react-toastify";
import "./interview_page.css";

const InterviewPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [interview, setInterview] = useState(null);
    const [answers, setAnswers] = useState({});
    const [listeningIndex, setListeningIndex] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const recognitionRef = useRef(null);
    // ADD STATE FOR PLAYBACK
    const [currentAudio, setCurrentAudio] = useState(null);
    const audioRef = useRef(null);

    // Function to play Gemini TTS for a question
    const playQuestionAudio = async (questionText) => {
        try {
            // Stop previous audio if playing
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }

            const response = await fetch("http://localhost:5000/api/tts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    text: questionText,
                    prompt: "Read this interview question in a clear and friendly professional tone.",
                    speaker: "Callirhoe",
                }),
            });

            const data = await response.json();
            if (!data.audio) throw new Error("No audio returned from API");

            // Convert base64 → audio and play
            const audioSrc = "data:audio/wav;base64," + data.audio;
            const audio = new Audio(audioSrc);
            audioRef.current = audio;
            setCurrentAudio(audioSrc);
            audio.play();
        } catch (err) {
            // console.error("Failed to play question:", err);
            // toast.error("Could not generate question audio.");
        }
    };

    // gemini tts useeffect
    useEffect(() => {
        if (interview && interview.questions?.length > 0) {
            // Automatically play first question
            playQuestionAudio(interview.questions[0]);
        }
    }, [interview]);

    // Load interview data
    useEffect(() => {
        const fetchInterview = async () => {
            try {
                const docRef = doc(db, "interviews", id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setInterview({ id: docSnap.id, ...docSnap.data() });
                } else {
                    toast.error("Interview not found!");
                    navigate("/dashboard");
                }
            } catch (err) {
                console.error(err);
                toast.error("Failed to load interview.");
            } finally {
                setLoading(false);
            }
        };
        fetchInterview();
    }, [id, navigate]);

    const handleAnswerChange = (index, value) => {
        setAnswers((prev) => ({ ...prev, [index]: value }));
    };

    // 🎤 Start/Stop voice input
    const handleVoiceInput = (index) => {
        if (
            !(
                "webkitSpeechRecognition" in window ||
                "SpeechRecognition" in window
            )
        ) {
            toast.error("Speech recognition not supported in this browser.");
            return;
        }

        if (listeningIndex === index) {
            // stop if already listening
            recognitionRef.current?.stop();
            setListeningIndex(null);
            return;
        }

        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = "en-US";
        recognition.interimResults = false;
        recognition.continuous = false;

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            handleAnswerChange(
                index,
                (answers[index] || "") + " " + transcript
            );
        };

        recognition.onerror = (e) => {
            console.error(e);
            toast.error("Voice input error occurred.");
        };

        recognition.onend = () => {
            setListeningIndex(null);
        };

        recognitionRef.current = recognition;
        recognition.start();
        setListeningIndex(index);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const prompt = `
You are an expert technical interviewer.
Review the candidate's answers and provide detailed feedback and a score out of 100.
Don't write "Here's a detailed review of the candidate's answer:".
Talk in personal tone, active voice (say "you did" instead of "the candidate did").
Give Score in last line only.

Questions and Answers:
${interview.questions
    .map((q, i) => `Q${i + 1}: ${q}\nA${i + 1}: ${answers[i] || "No answer"}`)
    .join("\n\n")}
`;

            // Call backend
            const res = await fetch("https://hireready-12.onrender.com/generate-review", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt }),
            });

            const data = await res.json();
            console.log(data);

            let text =
                data.candidates?.[0]?.content?.parts?.[0]?.text ||
                "No response from AI";

            // Split into lines
            const lines = text.trim().split("\n");
            const lastLine = lines[lines.length - 1];

            // Extract score from last line
            const match = lastLine.match(/(\d{1,3})\/?100/);
            const score = match ? Number(match[1]) : null;

            // Remove last line from feedback
            const feedback = lines.slice(0, -1).join("\n").trim();

            toast.success("Interview reviewed successfully!");

            // Log separately
            console.log("AI Feedback:\n", feedback);
            console.log("Score:", score);

            // Optionally update Firestore
            try {
                const docRef = doc(db, "interviews", id);
                await updateDoc(docRef, {
                    answers,
                    feedback,
                    score,
                    reviewedAt: serverTimestamp(),
                    reviewed: true,
                });
                console.log("Firestore updated successfully");
            } catch (err) {
                console.error("Failed to update Firestore:", err);
            }
            navigate("/feedback", {
                state: {
                    feedback,
                    score,
                    interviewTitle: `${interview.role} (${interview.techStack})`,
                    date: new Date().toISOString(),
                },
            });
        } catch (error) {
            console.error(error);
            toast.error("Failed to evaluate answers.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <p className="loading">Loading interview...</p>;
    if (!interview) return null;

    return (
        <div className="interview-container">
            <form className="interview-session" onSubmit={handleSubmit}>
                <div className="logo">HireReady</div>
                <h2 className="form-title">
                    {interview.role} ({interview.techStack})
                </h2>
                <p className="form-desc">
                    Answer the following {interview.numQuestions} questions to
                    complete your {interview.interviewType} interview.
                </p>

                {interview.questions.map((q, i) => (
                    <div className="question-block" key={i}>
                        <label className="question-label">
                            Question {i + 1}
                        </label>
                        <p className="question-text">{q}</p>
                        <div className="answer-container">
                            <textarea
                                className="answer-box"
                                rows="4"
                                placeholder="Type or speak your answer..."
                                value={answers[i] || ""}
                                onChange={(e) =>
                                    handleAnswerChange(i, e.target.value)
                                }
                                required
                            />
                            <button
                                type="button"
                                className={`mic-btn ${
                                    listeningIndex === i ? "listening" : ""
                                }`}
                                onClick={() => handleVoiceInput(i)}
                            >
                                {listeningIndex === i ? "🎙️ Stop" : "🎤 Speak"}
                            </button>
                        </div>
                    </div>
                ))}

                <button
                    type="submit"
                    className="submit-btn"
                    disabled={submitting}
                >
                    {submitting ? "Evaluating..." : "Submit Answers"}
                </button>
            </form>
        </div>
    );
};

export default InterviewPage;
