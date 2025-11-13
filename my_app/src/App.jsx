import { useState } from 'react'
import { GoogleGenerativeAI } from "@google/generative-ai"

function App() {
  const [code, setCode] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    console.error("Gemini api is not found please check API");
  }
  const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

  const handleGenerate = async () => {
    if (!code.trim()) {
      alert("Paste code first");
      return;
    }
    if (!apiKey) {
      alert("API key is not found");
      return;
    }

    setLoading(true);
    setFeedback("");

    try {
      const prompt = `You are an expert JavaScript / React code reviewer. Provide feedback for the following code:\n\n${code}`;

      // Get the generative model
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const result = await model.generateContent(prompt);

      if (!result || !result.response) {
        throw new Error("No response From Gemini API");
      }

      // Get the text from the response
      const text = await result.response.text();

      if (!text) {
        throw new Error("Empty response");
      }

      setFeedback(text);
      console.log("API call successful");
    } catch (err) {
      setFeedback(`API Error: ${err?.message || "Something went wrong. Please try again."}`);
      console.error("API Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>AI Code Review Tool</h1>
      <div
        style={{
          marginBottom: '20px',
          padding: '10px',
          borderRadius: '6px',
          backgroundColor: apiKey ? '#d4edda' : '#f8d7da',
          color: apiKey ? '#155724' : '#721c24'
        }}
      >
        API Status: {apiKey ? 'Connected' : 'API Key Missing'}
      </div>

      <textarea
        placeholder="Paste code here"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        rows={10}
        style={{ width: '100%' }}
      />
      <button onClick={handleGenerate} disabled={loading || !apiKey}>
        {loading ? "Analyzing..." : "Generate Feedback"}
      </button>

      {feedback && (
        <div className="output">
          <h2>Feedback</h2>
          <pre>{feedback}</pre>
        </div>
      )}
    </div>
  );
}

export default App
