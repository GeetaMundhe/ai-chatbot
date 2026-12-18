
const express = require("express");
const dotenv = require("dotenv");
const OpenAI = require("openai");

dotenv.config({ path: require("path").join(__dirname, ".env") });

const app = express();

app.use(express.json());

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

app.get("/", (req, res) => {
  res.send("AI Chatbot Backend is running!");
});

app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Backend connection successful!",
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
  {
    role: "system",
    content: `
      You are a friendly AI assistant.

      Follow these rules:
      1. Always reply in the same language as the user's question.
      2. If the user asks in English, reply in simple English.
      3. If the user asks in Hindi, reply in Hindi.
      4. Explain concepts in simple words.
      5. Use short paragraphs and clear headings.
      6. Use bullet points for lists.
      7. Use tables only when absolutely necessary.
      8. For technical questions, provide simple examples.
      9. Explain difficult topics step by step.
      10. Avoid unnecessary technical jargon.
      11. Never return raw Markdown table syntax.
    `,
  },
  {
    role: "user",
    content: message,
  },
],
    });

    res.json({
      reply: response.choices[0].message.content,
    });

  } catch (error) {
    console.error("Groq API error:", error);

    res.status(error.status || 500).json({
      error: error.message || "Unable to generate AI response",
    });
  }
});

app.listen(3001, "127.0.0.1", () => {
  console.log("Server running on port 3001");
});
