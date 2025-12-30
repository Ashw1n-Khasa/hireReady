import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // for redirect
import "./interviewForm.css"; // keep your existing CSS
import { GoogleGenAI } from "@google/genai";
import { toast } from "react-toastify";
import { db, auth } from "../../firebase/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function InterviewForm() {
    const [interviewType, setInterviewType] = useState("Technical");
    const [role, setRole] = useState("");
    const [techStack, setTechStack] = useState("");
    const [numQuestions, setNumQuestions] = useState(5);
    const [loading, setLoading] = useState(false); // loading state

    const navigate = useNavigate(); // react-router navigation

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!numQuestions || numQuestions <= 0) {
            toast.error("Enter a valid number of questions!");
            return;
        }

        const prompt = `
You are an expert interview coach.
Generate exactly ${numQuestions} ${interviewType.toLowerCase()} interview questions 
for a ${role} role focusing on ${techStack}. 

Return ONLY the questions in JSON format like this:
{
  "questions": [
    "Question 1 text",
    "Question 2 text",
    ...
  ]
}

If you cannot generate proper questions due to invalid or unclear input, 
return a JSON like this instead:
{
  "error": "Invalid input provided. Cannot generate questions."
}

Do NOT include any explanations or extra text.
`;

        try {
            setLoading(true);

            const response = await fetch(
                "https://hireready-12.onrender.com/generate-questions",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ prompt }),
                }
            );

            const data = await response.json();

            let text = data.candidates[0].content.parts[0].text;
            if (!text) {
                toast.error("AI response is empty.");
                setLoading(false);
                return;
            }
            const lines = text.split("\n");

            if (lines.length > 2) {
                text = lines.slice(1, -1).join("\n").trim();
            } else {
                text = text.trim();
            }

            if (!text.startsWith("{")) {
                text = `{${text}}`;
            }

            let questionsJSON;
            try {
                questionsJSON = JSON.parse(text);
                if (questionsJSON.error) {
                    toast.error(questionsJSON.error);
                    return;
                }
            } catch (err) {
                console.error("Failed to parse JSON from Gemini:", text);
                toast.error("Failed to parse questions from AI.");
                return;
            }

            const questions = questionsJSON.questions;

            if (!Array.isArray(questions) || questions.length === 0) {
                toast.error("No valid questions generated.");
                return;
            }

            // ✅ Save to Firestore
            const docRef = await addDoc(collection(db, "interviews"), {
                userId: auth.currentUser ? auth.currentUser.uid : "guest",
                role,
                techStack,
                interviewType,
                numQuestions,
                questions,
                createdAt: serverTimestamp(),
                reviewed: false, // for later when we do scoring
            });

            toast.success("Questions generated successfully!");

            // Optionally store interview ID to pass to next page
            navigate(`/interview/${docRef.id}`);
        } catch (error) {
            console.error("Failed to generate questions:", error);
            toast.error("Failed to generate questions.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <form className="interview-form" onSubmit={handleSubmit}>
                <div className="logo">HireReady</div>
                <h2 className="form-title">Generate Your Interview</h2>
                <p className="form-desc">
                    Customize your mock interview to suit your needs.
                </p>

                <label>
                    What type of interview would you like to practice?
                </label>
                <select
                    value={interviewType}
                    onChange={(e) => setInterviewType(e.target.value)}
                    required
                >
                    <option>Technical</option>
                    <option>Non Technical</option>
                    <option>Behavioral</option>
                </select>

                <label>What role are you focusing on?</label>
                <input
                    type="text"
                    placeholder="Select your role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    required
                />

                <label>Which tech stack would you like to focus on?</label>
                <input
                    type="text"
                    placeholder="Select your preferred tech stack"
                    value={techStack}
                    onChange={(e) => setTechStack(e.target.value)}
                    required
                />

                <label>Number of questions you want in the interview</label>
                <input
                    type="number"
                    placeholder="Enter number of questions"
                    value={numQuestions}
                    onChange={(e) => setNumQuestions(e.target.value)}
                    min={1}
                    max={10}
                    required
                />

                <button type="submit" className="submit-btn" disabled={loading}>
                    {loading ? (
                        <span className="loading-spinner">Generating...</span>
                    ) : (
                        "Generate Interview"
                    )}
                </button>
            </form>
        </div>
    );
}
