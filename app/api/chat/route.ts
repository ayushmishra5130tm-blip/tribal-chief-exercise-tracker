import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';

export async function POST(req: Request) {
  const { messages } = await req.json();

  // Check for API Key — return a friendly message if missing
  if (!process.env.OPENAI_API_KEY) {
    const errorMsg =
      'I am your AI fitness assistant! However, the OPENAI_API_KEY is missing from your environment. Please add it to your Vercel environment variables so I can analyze your workout data and answer your questions!';
    return new Response(errorMsg);
  }

  try {
    const systemPrompt = `You are Tribal Chief's expert AI fitness coach. 
    You help the user optimize their workouts, fix their form, and understand exercises.
    Keep answers concise, encouraging, and highly accurate.`;

    const result = await streamText({
      model: openai('gpt-4o-mini'),
      system: systemPrompt,
      messages,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error('AI Error:', error);
    return new Response(
      'An error occurred while connecting to the AI. Please check your API keys and try again.',
      { status: 500 }
    );
  }
}
