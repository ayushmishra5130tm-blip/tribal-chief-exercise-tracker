create table exercises (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  sets integer default 0,
  reps integer default 0,
  weight numeric default 0,
  duration integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on Row Level Security
alter table exercises enable row level security;

-- Create a policy that allows anyone to read/write for local development
create policy "Allow public access for local dev" on exercises for all using (true);
