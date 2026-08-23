create extension if not exists pgcrypto;

create table if not exists public.classes (
  id text primary key,
  name text not null,
  grade integer not null,
  subject text not null,
  chapter text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  id text primary key,
  class_id text not null references public.classes(id) on delete cascade,
  name text not null,
  initials text not null,
  language_preference text not null default 'en'
    check (language_preference in ('en', 'hi')),
  grade integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.concepts (
  id text primary key,
  label text not null,
  chapter text not null,
  display_order integer not null default 0
);

create table if not exists public.misconceptions (
  id text primary key,
  concept_id text not null references public.concepts(id) on delete cascade,
  label text not null,
  student_friendly_label text not null,
  explanation text not null
);

create table if not exists public.textbook_chunks (
  id uuid primary key default gen_random_uuid(),
  concept_id text not null references public.concepts(id) on delete cascade,
  book text not null,
  chapter text not null,
  page integer not null,
  excerpt text not null,
  source_url text,
  image_url text,
  keywords text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.learning_events (
  id uuid primary key default gen_random_uuid(),
  student_id text not null references public.students(id) on delete cascade,
  class_id text not null references public.classes(id) on delete cascade,
  concept_id text not null references public.concepts(id),
  misconception_id text references public.misconceptions(id),
  state text not null check (state in ('unseen', 'shaky', 'stable')),
  source text not null check (source in ('chat', 'quick_check', 'practice')),
  language text not null check (language in ('en', 'hi')),
  confidence numeric not null default 0 check (confidence >= 0 and confidence <= 1),
  citation jsonb,
  student_utterance text,
  created_at timestamptz not null default now()
);

create table if not exists public.student_concept_mastery (
  student_id text not null references public.students(id) on delete cascade,
  concept_id text not null references public.concepts(id) on delete cascade,
  state text not null default 'unseen' check (state in ('unseen', 'shaky', 'stable')),
  confidence numeric not null default 0 check (confidence >= 0 and confidence <= 1),
  correct_targeted_answers integer not null default 0,
  last_misconception_id text references public.misconceptions(id),
  updated_at timestamptz not null default now(),
  primary key (student_id, concept_id)
);

create index if not exists learning_events_class_concept_idx
  on public.learning_events(class_id, concept_id);

create index if not exists learning_events_misconception_idx
  on public.learning_events(misconception_id);

alter table public.learning_events replica identity full;
alter table public.student_concept_mastery replica identity full;

-- Enable Realtime for the two tables. If already enabled, run only the
-- statements appropriate to the current publication configuration.
do $$
begin
  alter publication supabase_realtime add table public.learning_events;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.student_concept_mastery;
exception when duplicate_object then null;
end $$;

-- Demo development policy. Tighten these policies before production.
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.concepts enable row level security;
alter table public.misconceptions enable row level security;
alter table public.textbook_chunks enable row level security;
alter table public.learning_events enable row level security;
alter table public.student_concept_mastery enable row level security;

create policy "demo read classes"
on public.classes for select
to anon, authenticated
using (true);

create policy "demo read students"
on public.students for select
to anon, authenticated
using (true);

create policy "demo read concepts"
on public.concepts for select
to anon, authenticated
using (true);

create policy "demo read misconceptions"
on public.misconceptions for select
to anon, authenticated
using (true);

create policy "demo read textbook chunks"
on public.textbook_chunks for select
to anon, authenticated
using (true);

create policy "demo read learning events"
on public.learning_events for select
to anon, authenticated
using (true);

create policy "demo read mastery"
on public.student_concept_mastery for select
to anon, authenticated
using (true);
