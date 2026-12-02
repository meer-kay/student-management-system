-- Student register for the Student Management System.
-- Run once in the Supabase SQL editor, or with the Supabase CLI: supabase db push

create extension if not exists pgcrypto;

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  class text not null,
  status text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint students_status_check check (status in ('Active', 'Inactive')),
  constraint students_name_length check (char_length(trim(name)) >= 2),
  constraint students_email_lowercase check (email = lower(email)),
  constraint students_phone_length check (char_length(trim(phone)) >= 7),
  constraint students_class_length check (char_length(trim(class)) >= 1)
);

create unique index if not exists students_email_lower_idx
  on public.students (lower(email));

create index if not exists students_status_idx
  on public.students (status);

create index if not exists students_created_at_idx
  on public.students (created_at desc);

create index if not exists students_name_idx
  on public.students (name);

create or replace function public.set_students_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists students_set_updated_at on public.students;

create trigger students_set_updated_at
before update on public.students
for each row
execute function public.set_students_updated_at();

alter table public.students enable row level security;
