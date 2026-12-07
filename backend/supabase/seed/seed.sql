-- CareerLink Starter Seed Data (Idempotent)
-- Populates the canonical skills catalog for skill matching and profiles

insert into public.skills (name, category)
values
  ('React', 'Frontend'),
  ('TypeScript', 'Frontend'),
  ('HTML & CSS', 'Frontend'),
  ('Tailwind CSS', 'Frontend'),
  ('Next.js', 'Frontend'),
  ('Node.js', 'Backend'),
  ('PostgreSQL', 'Backend'),
  ('Supabase', 'Backend'),
  ('REST APIs', 'Backend'),
  ('Python', 'Backend'),
  ('Java', 'Backend'),
  ('C++', 'Backend'),
  ('Data Structures & Algorithms', 'Computer Science'),
  ('SQL & Database Design', 'Computer Science'),
  ('Git & GitHub', 'DevOps'),
  ('Docker', 'DevOps'),
  ('Machine Learning', 'Data & AI'),
  ('Data Analysis', 'Data & AI'),
  ('UI/UX Design', 'Design'),
  ('Figma', 'Design'),
  ('Technical Writing', 'Career & Soft Skills'),
  ('Public Speaking', 'Career & Soft Skills'),
  ('Resume & Portfolio Review', 'Career & Soft Skills'),
  ('Interview Preparation', 'Career & Soft Skills')
on conflict (name) do nothing;
