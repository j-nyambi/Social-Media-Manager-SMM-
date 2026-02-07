// Google Gemini API Integration
// POPIA Compliant: Only send content topics - NEVER personal data

const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

export interface GeminiSuggestions {
  captions?: string[];
  hashtags?: string[];
  imageTypes?: string[];
  commentTemplates?: string[];
}

interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: {
        text?: string;
      }[];
    };
  }[];
  error?: {
    message: string;
  };
}

// Sanitize input to ensure no personal data is sent
function sanitizeInput(input: string): string {
  // Remove email patterns
  let sanitized = input.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL]');
  // Remove phone patterns
  sanitized = sanitized.replace(/(\+?[0-9]{1,3}[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}/g, '[PHONE]');
  // Remove common personal data patterns
  sanitized = sanitized.replace(/\b(ID|passport|SSN|social security)[\s:]*[A-Z0-9-]+/gi, '[REDACTED]');
  return sanitized;
}

export async function generateBrainstormSuggestions(
  topic: string,
  context?: string
): Promise<{ success: boolean; suggestions?: GeminiSuggestions; error?: string }> {
  if (!GEMINI_API_KEY) {
    return {
      success: false,
      error: 'Gemini API key not configured. Please add NEXT_PUBLIC_GEMINI_API_KEY to your .env.local file.',
    };
  }

  // Sanitize inputs - POPIA compliance
  const sanitizedTopic = sanitizeInput(topic);
  const sanitizedContext = context ? sanitizeInput(context) : '';

  const prompt = `You are a social media content strategist. Based on the following topic, provide creative suggestions for social media content.

Topic: ${sanitizedTopic}
${sanitizedContext ? `Additional context: ${sanitizedContext}` : ''}

Please provide your response in the following JSON format (and nothing else):
{
  "captions": ["caption 1", "caption 2", "caption 3", "caption 4", "caption 5"],
  "hashtags": ["hashtag1", "hashtag2", "hashtag3", "hashtag4", "hashtag5", "hashtag6", "hashtag7", "hashtag8", "hashtag9", "hashtag10"],
  "imageTypes": ["suggestion 1 for visual content type", "suggestion 2", "suggestion 3"],
  "commentTemplates": ["template response 1 for engaging with followers", "template 2", "template 3"]
}

Guidelines:
- Captions should be engaging, include a call-to-action where appropriate
- Hashtags should be relevant and mix popular with niche tags (without the # symbol)
- Image types should suggest what kind of visual content would work best
- Comment templates should help engage with audience responses`;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt,
          }],
        }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 1024,
        },
      }),
    });

    const data: GeminiResponse = await response.json();

    if (data.error) {
      return {
        success: false,
        error: data.error.message,
      };
    }

    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textResponse) {
      return {
        success: false,
        error: 'No response from Gemini API',
      };
    }

    // Parse the JSON response
    try {
      // Extract JSON from the response (in case there's extra text)
      const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return {
          success: false,
          error: 'Could not parse response from Gemini',
        };
      }

      const suggestions: GeminiSuggestions = JSON.parse(jsonMatch[0]);
      return {
        success: true,
        suggestions,
      };
    } catch (parseError) {
      return {
        success: false,
        error: 'Failed to parse Gemini response',
      };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to connect to Gemini API',
    };
  }
}

// Generate a conversational response for the chat
export async function generateChatResponse(
  message: string,
  conversationHistory: { role: 'user' | 'assistant'; content: string }[]
): Promise<{ success: boolean; response?: string; suggestions?: GeminiSuggestions; error?: string }> {
  if (!GEMINI_API_KEY) {
    return {
      success: false,
      error: 'Gemini API key not configured. Please add NEXT_PUBLIC_GEMINI_API_KEY to your .env.local file.',
    };
  }

  // Sanitize the message - POPIA compliance
  const sanitizedMessage = sanitizeInput(message);

  const systemContext = `You are a helpful social media content strategist assistant. Help users brainstorm ideas for their social media content. Be creative, engaging, and provide actionable suggestions.

When users ask for content ideas, captions, hashtags, or image suggestions, provide them in a conversational way AND also include a structured JSON block at the end of your response with the format:

<suggestions>
{
  "captions": ["caption suggestions if relevant"],
  "hashtags": ["relevant hashtags without #"],
  "imageTypes": ["visual content suggestions if relevant"],
  "commentTemplates": ["engagement templates if relevant"]
}
</suggestions>

Only include the suggestions block if you're providing specific content suggestions. Keep your conversational response helpful and friendly.`;

  const formattedHistory = conversationHistory.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: sanitizeInput(msg.content) }],
  }));

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          { role: 'user', parts: [{ text: systemContext }] },
          { role: 'model', parts: [{ text: 'I understand. I\'m ready to help with social media content brainstorming!' }] },
          ...formattedHistory,
          { role: 'user', parts: [{ text: sanitizedMessage }] },
        ],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 2048,
        },
      }),
    });

    const data: GeminiResponse = await response.json();

    if (data.error) {
      return {
        success: false,
        error: data.error.message,
      };
    }

    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textResponse) {
      return {
        success: false,
        error: 'No response from Gemini API',
      };
    }

    // Extract suggestions if present
    let suggestions: GeminiSuggestions | undefined;
    let cleanResponse = textResponse;

    const suggestionsMatch = textResponse.match(/<suggestions>([\s\S]*?)<\/suggestions>/);
    if (suggestionsMatch) {
      try {
        suggestions = JSON.parse(suggestionsMatch[1].trim());
        cleanResponse = textResponse.replace(/<suggestions>[\s\S]*?<\/suggestions>/, '').trim();
      } catch (e) {
        // Suggestions parsing failed, continue without them
      }
    }

    return {
      success: true,
      response: cleanResponse,
      suggestions,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to connect to Gemini API',
    };
  }
}

// Check if API is configured
export function isGeminiConfigured(): boolean {
  return !!GEMINI_API_KEY;
}
