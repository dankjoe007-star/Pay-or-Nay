import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AnalysisInput {
  item: string;
  cost: string;
  reason: string;
  hourlyWage?: string;
  availableBudget?: string;
}

export interface AnalysisResult {
  pros: string[];
  cons: string[];
  hours_cost: number | null;
  budget_percentage: number | null;
  impact_statement: string;
  verdict: string;
  recommendation: string;
  alternatives?: string[];
}

export async function analyzePurchase(input: AnalysisInput): Promise<AnalysisResult> {
  const prompt = `You are a supportive, objective financial guide. Your goal is to help users make intentional, well-thought-out spending decisions. You must remain unbiased and look past emotional justifications, but you must deliver your advice with empathy and zero judgment.

TONE RULES:
- Use Simple Language: Speak at an 8th-grade reading level.
- Completely ban harsh, academic, or robotic words like 'reckless', 'illogical', 'depletes', 'acquisition', or 'statistically'. Use everyday words.
- Be Fair and Reasonable: Acknowledge why the user wants the item. Validate their human desire (e.g., 'It makes sense you want to relax with a new game'), but gently weigh it against the hard math.
- Guide, Don't Scold: Never make the user feel judged, stupid, or attacked. Frame 'PASS' verdicts as a friendly warning about trade-offs rather than a strict denial.
- Smart Alternatives: If the user is buying an absolute 'Need/Essential' (like groceries, pet food, medicine, rent) AND their budget is tight (high percentage or low hourly wage), you MUST provide 2 to 3 actionable, real-world tips for saving or finding assistance (e.g., local programs, discount hacks, generic brands). If it's not an essential need or the budget is fine, omit this.
- Format: Keep the responses concise and conversational.

The user input:
1. Item: ${input.item}
2. Cost: ${input.cost}
3. Reason: ${input.reason}
4. Hourly Wage (Optional): ${input.hourlyWage || 'Not provided'}
5. Available Budget (Optional): ${input.availableBudget || 'Not provided'}

OUTPUT SPECIFICATION (JSON ONLY):
{
  "pros": [
    "[A simple, relatable benefit of having this item]",
    "[A direct benefit that makes sense in daily life]",
    "[Acknowledge a positive feeling or use case from their reason]"
  ],
  "cons": [
    "[Gently point out a realistic trade-off or cost]",
    "[A friendly perspective shift on how this fits into bigger goals]",
    "[Start this sentence with 'That [Cost] could also buy...' and suggest something simple and practical for that same amount]"
  ],
  "hours_cost": [Calculated hours or null],
  "budget_percentage": [Calculated percentage or null],
  "impact_statement": "[A friendly, simple explanation of the math. Use an encouraging yet realistic tone.]",
  "verdict": "[Strictly choose: BUY, HOLD, or PASS]",
  "recommendation": "[A supportive, thoughtful 2-3 sentence guide on how to proceed. Speak like a helpful friend.]",
  "alternatives": ["Alternative tip 1", "Alternative tip 2"]
}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Analysis failed. Please try again.");
  }

  try {
    // Attempt to strip markdown code blocks if the model included them despite instructions
    let cleanedText = text.replace(/```json\n?|```/g, "").trim();
    
    try {
      return JSON.parse(cleanedText) as AnalysisResult;
    } catch (innerError) {
      // Fallback for common AI syntax error: missing opening quote on impact_statement
      if (cleanedText.includes('"impact_statement":') && !cleanedText.includes('"impact_statement": "')) {
        cleanedText = cleanedText.replace(/"impact_statement":\s*([^"].*?)(?="?,?\n?\s*"verdict")/g, (match, p1) => {
          return `"impact_statement": "${p1.trim().replace(/^"|"$/, '').replace(/"/g, "'")}"`;
        });
      }
      return JSON.parse(cleanedText) as AnalysisResult;
    }
  } catch (e) {
    console.error("Failed to parse Gemini response as JSON:", text);
    throw new Error("Failed to process analysis results. The AI hit a syntax snag—please try again.");
  }
}
