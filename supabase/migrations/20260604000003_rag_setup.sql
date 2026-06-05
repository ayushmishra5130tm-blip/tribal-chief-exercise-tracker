-- Enable the pgvector extension to work with embedding vectors
create extension if not exists vector;

-- Add an embedding column to the exercise_library table
-- Using 1536 dimensions as it's the standard for OpenAI's text-embedding-3-small/text-embedding-ada-002
alter table exercise_library add column if not exists embedding vector(1536);

-- Create a function to search for exercises
create or replace function match_exercises (
  query_embedding vector(1536),
  match_threshold float,
  match_count int
)
returns table (
  id uuid,
  name text,
  category text,
  description text,
  steps jsonb,
  similarity float
)
language sql stable
as $$
  select
    exercise_library.id,
    exercise_library.name,
    exercise_library.category,
    exercise_library.description,
    exercise_library.steps,
    1 - (exercise_library.embedding <=> query_embedding) as similarity
  from exercise_library
  where 1 - (exercise_library.embedding <=> query_embedding) > match_threshold
  order by exercise_library.embedding <=> query_embedding
  limit match_count;
$$;
