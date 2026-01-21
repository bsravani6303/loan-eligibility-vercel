import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Loan advisor endpoint
app.post('/api/loanAdvisor', async (req, res) => {
  try {
    const formData = req.body;

    const apiKey = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      console.error('Missing GEMINI_API_KEY');
      return res.status(500).json({
        error: "GEMINI_API_KEY not configured. Please set VITE_GEMINI_API_KEY in your .env file"
      });
    }

    const ai = new GoogleGenAI({
      apiKey: apiKey,
    });

    const model = ai.getGenerativeModel({
      model: "gemini-1.5-flash",
    });

    const systemPrompt = `You are a senior financial risk analyst specializing in loan eligibility assessment.

Analyze the following financial profile and return a JSON response with:
1. "eligibilityScore" (0-100): Overall loan eligibility percentage
2. "riskLevel" (Low/Medium/High): Risk classification
3. "debtToIncomeRatio": Calculated debt-to-income ratio
4. "monthlyPaymentCapacity": Estimated monthly payment capacity
5. "recommendation": Brief recommendation (Approved/Conditional/Denied)
6. "keyFindings": Array of 3-5 key findings about the applicant
7. "suggestedAmount": Recommended loan amount based on profile
8. "suggestedTenure": Recommended loan tenure in months

Return ONLY valid JSON, no additional text.`;

    const userPrompt = `Financial Profile:
${JSON.stringify(formData, null, 2)}`;

    const result = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            { text: systemPrompt + '\n\n' + userPrompt }
          ]
        }
      ]
    });

    const responseText = result.response.text();
    
    // Parse the JSON response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid JSON response from AI');
    }
    
    const parsedResponse = JSON.parse(jsonMatch[0]);
    
    res.setHeader("Content-Type", "application/json");
    return res.status(200).json(parsedResponse);

  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({
      error: "AI service unavailable",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
