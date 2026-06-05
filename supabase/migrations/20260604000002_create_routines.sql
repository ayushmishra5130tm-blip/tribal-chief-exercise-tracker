create table routines (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  exercises jsonb not null default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on Row Level Security
alter table routines enable row level security;

-- Create a policy that allows anyone to read/write for local development
create policy "Allow public access for local dev" on routines for all using (true);

-- Insert some default routines
insert into routines (name, exercises) values
('Push Day', '["Bench Press", "Overhead Press", "Triceps Extension", "Push-up"]'::jsonb),
('Leg Day', '["Squat", "Deadlift", "Leg Press", "Calf Raises"]'::jsonb);
