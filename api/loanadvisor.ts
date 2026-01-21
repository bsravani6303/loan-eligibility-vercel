import type { VercelRequest, VercelResponse } from "@vercel/node";
import { GoogleGenAI } from "@google/genai";

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  try {
    const formData = req.body;

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY as string,
    });

    const model = ai.getGenerativeModel({
      model: "gemini-1.5-flash",
    });

    const result = await model.generateContent(`
Act as a senior financial risk analyst.

User Financial Profile:
${JSON.stringify(formData)}

Return ONLY valid JSON.
`);

    res.setHeader("Content-Type", "application/json");
    return res.status(200).send(result.response.text());

  } catch (error) {
    console.error("Gemini error:", error);
    return res.status(500).json({
      error: "AI service unavailable",
    });
  }
}