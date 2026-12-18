
import OpenAI from "openai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  try {
    const { message } = req.body || {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        error: "Groq API key is not configured",
      });
    }

    const groq = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    });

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
            8. Avoid unnecessary technical jargon.
            9. Never return raw Markdown table syntax.
          `,
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    return res.status(200).json({
      reply: response.choices[0].message.content,
    });

  } catch (error) {
    console.error("Groq API error:", error);

    return res.status(500).json({
      error: "Unable to generate AI response. Please try again.",
    });
  }
}
