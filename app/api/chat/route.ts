import { openai } from '@ai-sdk/openai';
import { streamText, embed } from 'ai';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(req: Request) {
  const { messages } = await req.json();
  const latestMessage = messages[messages.length - 1].content;

  // 1. Check for API Key
  if (!process.env.OPENAI_API_KEY) {
    const errorMsg = "I am your AI fitness assistant! However, the OPENAI_API_KEY is missing from your environment. Please add it to your .env.local file so I can analyze your workout data and answer your questions!";
    return new Response(errorMsg);
  }

  try {
    // 2. Generate Embedding for the user's query
    const { embedding } = await embed({
      model: openai.embedding('text-embedding-3-small'),
      value: latestMessage,
    });

    // 3. Retrieve relevant exercises from Supabase pgvector
    const { data: matchedExercises, error } = await supabase.rpc('match_exercises', {
      query_embedding: embedding,
      match_threshold: 0.5, // Return anything reasonably similar
      match_count: 3, // Top 3 most relevant
    });

    if (error) {
      console.error('Error fetching RAG context:', error);
    }

    // 4. Augment Prompt with Retrieved Context
    let contextString = "No specific exercises found in the database for this query.";
    if (matchedExercises && matchedExercises.length > 0) {
      contextString = matchedExercises.map((ex: any) => 
        `Exercise: ${ex.name} (Category: ${ex.category})\nDescription: ${ex.description}\nSteps: ${JSON.stringify(ex.steps)}`
      ).join('\n\n');
    }

    const systemPrompt = `You are FitTrack Pro's expert AI fitness coach. 
    You help the user optimize their workouts, fix their form, and understand exercises.
    
    Use the following exact exercises retrieved from the user's Exercise Library database to answer their question:
    ---
    ${contextString}
    ---
    
    If the database context does not contain the answer, you can give general fitness advice, but mention that it isn't in their specific database library. Keep answers concise, encouraging, and highly accurate.`;

    // 5. Generate and Stream AI Response
    const result = await streamText({
      model: openai('gpt-4o-mini'),
      system: systemPrompt,
      messages,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error('RAG Pipeline Error:', error);
    return new Response("An error occurred while connecting to the AI. Please check your API keys and try again.", { status: 500 });
  }
}
