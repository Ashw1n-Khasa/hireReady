import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json()); // parse JSON body

// Make sure you have GEMINI_API_KEY in your .env file
const GEMINI_URL =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
    process.env.GEMINI_API_KEY;

// Helper to build request body
function buildRequestBody(prompt) {
    return {
        contents: [
            {
                parts: [
                    {
                        text: prompt,
                    },
                ],
            },
        ],
    };
}

// Endpoint to generate interview questions
app.post("https://hireready-12.onrender.com/generate-questions", async (req, res) => {
    try {
        const { prompt } = req.body;

        const response = await fetch(GEMINI_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(buildRequestBody(prompt)),
        });

        const data = await response.json();

        // Pass full API response to frontend
        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to generate questions" });
    }
});

// Endpoint to generate review/feedback
app.post("https://hireready-12.onrender.com/generate-review", async (req, res) => {
    try {
        const { prompt } = req.body;

        const response = await fetch(GEMINI_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(buildRequestBody(prompt)),
        });

        const data = await response.json();

        // Pass full API response to frontend
        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to generate review" });
    }
});

app.post("/api/tts", async (req, res) => {
    const { text, prompt, speaker } = req.body;
    const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-tts:generateAudio?key=${process.env.GEMINI_API_KEY}`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "gemini-2.5-flash-tts",
                text,
                prompt,
                speaker,
            }),
        }
    );
    const d = await r.json();
    res.json({ audio: d.audio });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
