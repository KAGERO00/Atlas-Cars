-- Atlas Cars (Supabase) schema
-- Run in Supabase SQL Editor.

-- Enable UUID generation
create extension if not exists pgcrypto;

-- Cars table
create table if not exists public.cars (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  year integer not null,
  price numeric not null default 0,
  fuel text not null default 'بنزين',
  transmission text not null default 'يدوي',
  mileage integer not null default 0,
  note text,
  location text default 'مراكش',
  status text not null default 'available' check (status in ('available', 'sold')),
  images text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists cars_created_at_idx on public.cars (created_at desc);

alter table public.cars enable row level security;

-- Public read for the showroom (anon/public visitors)
drop policy if exists "Public can read cars" on public.cars;
create policy "Public can read cars"
  on public.cars for select
  to anon, authenticated
  using (true);

-- Storage bucket for car images (public bucket so image URLs work on the site)
insert into storage.buckets (id, name, public)
values ('car-images', 'car-images', true)
on conflict (id) do update set public = true;

-- Public read access for car image files
drop policy if exists "Public can read car images" on storage.objects;
create policy "Public can read car images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'car-images');
