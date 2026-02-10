import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

const model = new ChatOpenAI({
  temperature: 0,
  model: "gpt-3.5-turbo",
  apiKey: process.env.OPENAI_API_KEY,
});

// 🔹 Simple keyword-based fallback (no AI needed)
function fallbackMatch(resumeText, jobDescription) {
  const resumeWords = resumeText.toLowerCase().split(/\W+/);
  const jobWords = jobDescription.toLowerCase().split(/\W+/);

  const common = resumeWords.filter(word => jobWords.includes(word));
  const uniqueCommon = [...new Set(common)];

  const score = Math.min(90, uniqueCommon.length * 10);

  return {
    score: score || 30,
    reason: "Fallback match based on keyword overlap between resume and job description.",
  };
}

export async function getJobMatch(resumeText, jobDescription) {
  const prompt = `
Resume:
${resumeText}

Job Description:
${jobDescription}

Task:
Give a match score from 0 to 100.
Explain briefly why.

Return strictly JSON:
{
  "score": number,
  "reason": "string"
}
`;

  try {
    const response = await model.invoke([
      new HumanMessage(prompt),
    ]);

    return JSON.parse(response.content);
  } catch (error) {
    console.warn("⚠️ OpenAI unavailable, using fallback logic");

    // ✅ Fallback when quota / API fails
    return fallbackMatch(resumeText, jobDescription);
  }
}
