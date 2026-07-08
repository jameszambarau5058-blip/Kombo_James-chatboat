// server.js
// Backend for the AI Chat Website (index.html / index.js / style.css)

const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Anthropic API config
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const ANTHROPIC_MODEL = "claude-sonnet-5"; // update if you want a different model

if (!ANTHROPIC_API_KEY) {
    console.warn("WARNING: ANTHROPIC_API_KEY is not set. Add it to a .env file.");
}

app.use(cors());
app.use(express.json());

// Serve the frontend files (index.html, index.js, style.css)
app.use(express.static(path.join(__dirname)));

// Chat endpoint
app.post("/chat", async (req, res) => {
    const userMessage = (req.body.message || "").trim();

    if (!userMessage) {
        return res.status(400).json({ reply: "Please enter a message." });
    }

    try {
        const response = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": ANTHROPIC_API_KEY,
                "anthropic-version": "2023-06-01"
            },
            body: JSON.stringify({
                model: ANTHROPIC_MODEL,
                max_tokens: 1024,
                messages: [
                    { role: "user", content: userMessage }
                ]
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            console.error("Anthropic API error:", errText);
            return res.status(500).json({ reply: "Sorry, the AI service returned an error." });
        }

        const data = await response.json();

        // Extract text from the response content blocks
        const reply = (data.content || [])
            .filter(block => block.type === "text")
            .map(block => block.text)
            .join("\n") || "Sorry, I didn't get a response.";

        res.json({ reply });

    } catch (error) {
        console.error("Server error:", error);
        res.status(500).json({ reply: "Sorry, I couldn't connect to the AI service." });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
