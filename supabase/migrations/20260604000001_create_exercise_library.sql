create table exercise_library (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  category text not null,
  description text,
  steps jsonb not null default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on Row Level Security
alter table exercise_library enable row level security;

-- Create a policy that allows anyone to read/write for local development
create policy "Allow public access for local dev" on exercise_library for all using (true);
