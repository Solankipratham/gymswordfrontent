const Groq = require("groq-sdk");

const MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

let client = null;

const getClient = () => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing in your .env file.");
  }

  if (!client) {
    client = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  return client;
};

const generateReply = async ({ messages, fallback }) => {
  try {
    const groq = getClient();

    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 1000,
    });

    const reply = completion?.choices?.[0]?.message?.content?.trim();

    if (!reply) {
      return fallback();
    }

    return reply;
  } catch (err) {
    console.error("========== GROQ ERROR ==========");
    console.error("Message:", err.message);

    if (err.status) {
      console.error("Status:", err.status);
    }

    if (err.code) {
      console.error("Code:", err.code);
    }

    console.error(err);
    console.error("================================");

    return fallback();
  }
};

module.exports = {
  generateReply,
};