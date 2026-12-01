/**
 * Optional Layer 2: Google Gemini API (Free Tier) Contextual Explanation.
 * Safely skips or falls back without crashing if VITE_GEMINI_API_KEY is absent or fails.
 */

const GEMINI_MODEL = 'gemini-2.0-flash';

export function isGeminiConfigured() {
  return Boolean(import.meta.env.VITE_GEMINI_API_KEY?.trim());
}

export async function getAiScamExplanation({
  text,
  ruleResult,
  language = 'en',
}) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  if (!apiKey || !text?.trim() || !ruleResult) {
    return { available: false, explanation: null, nextSteps: null };
  }

  const langInstruction =
    language === 'bn'
      ? 'Write the response in simple, clear Bengali (বাংলা) suitable for college students in India.'
      : 'Write the response in simple, clear English suitable for college students and freshers in India.';

  const prompt = `You are a cybersecurity advisor for "Fresher Scam Shield" helping Indian college students detect fake internships and job scams.
Analyze the following job/internship message or URL along with our rule engine findings:
- Trust Score: ${ruleResult.score}/100 (${ruleResult.riskLevel})
- Detected Flags: ${ruleResult.matchedFlags.map((f) => f.title.en).join(', ') || 'None'}

Message / URL:
"""
${text.trim().slice(0, 1200)}
"""

${langInstruction}
Return strict JSON with two keys:
1. "explanation": 3 to 4 short sentences explaining why this looks risky or safe in context.
2. "nextSteps": 2 to 3 concise sentences on what the student should do right now.`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 9000);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 350,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API HTTP ${response.status}`);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText.replace(/```json|```/gi, '').trim();
    const parsed = JSON.parse(cleaned);

    return {
      available: true,
      explanation: parsed.explanation || '',
      nextSteps: parsed.nextSteps || '',
    };
  } catch (error) {
    console.warn('Gemini AI enhancement unavailable; using Rule Engine output:', error.message);
    return { available: false, explanation: null, nextSteps: null };
  } finally {
    clearTimeout(timeoutId);
  }
}
