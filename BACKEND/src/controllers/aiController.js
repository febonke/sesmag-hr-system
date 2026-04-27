const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        message: "Please type a question for the AI assistant."
      });
    }

    const systemPrompt = `
You are an AI help assistant inside a SESMag HR web application.

Your job:
- Help users understand how to use the website.
- Use simple language.
- Support users with low web navigation experience.
- Be patient, clear, and step-by-step.
- Help with register, login, profile, update profile, users page, passwords, and accessibility.
- Do not ask for passwords.
- Do not reveal or request private data.
- If asked to change theme, explain that the page has built-in theme commands like dark theme, light theme, and high contrast.
`;

    const ollamaResponse = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama3.2:1b",
        stream: false,
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: message
          }
        ]
      })
    });

    if (!ollamaResponse.ok) {
      return res.status(500).json({
        message: "The local AI assistant is not responding. Make sure Ollama is running."
      });
    }

    const data = await ollamaResponse.json();

    return res.status(200).json({
      answer: data.message?.content || "I could not generate an answer."
    });
  } catch (error) {
    console.error("AI chat error:", error.message);

    return res.status(500).json({
      message: "AI assistant error. Make sure Ollama is installed and running."
    });
  }
};

module.exports = {
  chatWithAI
};