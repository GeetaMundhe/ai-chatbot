
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

 
const sendMessage = async () => {
  if (!input.trim()) return;

  const userMessage = {
    id: Date.now(),
    text: input,
    sender: "user",
  };

  setMessages((prev) => [...prev, userMessage]);

  const currentInput = input;
  setInput("");

  try {
const response = await fetch("/api/chat", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    message: currentInput,
  }),
});

const responseText = await response.text();

console.log("HTTP Status:", response.status);
console.log("Server Response:", responseText);

let data;

try {
  data = JSON.parse(responseText);
} catch {
  throw new Error("Server returned an invalid or empty response");
}

if (!response.ok) {
  throw new Error(data.error || "API request failed");
}

setMessages((prev) => [
  ...prev,
  {
    id: Date.now() + 1,
    text: data.reply,
    sender: "ai",
  },
]);


  } catch (error) {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now() + 1,
        text: "Sorry, " + error.message,
        sender: "ai",
      },
    ]);
  }
};


  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="chat-container">

      {/* Header */}
      <header className="chat-header">
        <div className="logo">
          <span>✦</span>
          <h2>AI Assistant</h2>
        </div>

        <button onClick={clearChat} className="clear-btn">
          Clear Chat
        </button>
      </header>

      {/* Chat Body */}
      <main className="chat-body">

        {messages.length === 0 ? (
          <div className="welcome-screen">
            <div className="welcome-icon">✦</div>
            <h1>How can I help you today?</h1>
            <p>Ask me anything and let's explore together.</p>
          </div>
        ) : (
          <div className="messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.sender}`}
              >
                <div className="avatar">
                  {message.sender === "user" ? "U" : "AI"}
                </div>

                <div className="message-text">
                  {message.sender === "ai" ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.text}
                    </ReactMarkdown>
                  ) : (
                    message.text
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </main>

      {/* Input Area */}
      <footer className="chat-footer">
        <div className="input-wrapper">
          <input
            type="text"
            placeholder="Message AI Assistant..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
          />

          <button onClick={sendMessage}>
            Send ↑
          </button>
        </div>

        <p>AI can make mistakes. Verify important information.</p>
      </footer>

    </div>
  );
}

export default App;
