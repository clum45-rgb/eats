-- Run in the Supabase SQL editor if these columns are missing.
-- Safe to re-run.
--
-- After this, seed with a service role key (RLS blocks the anon key):
--   SUPABASE_SERVICE_ROLE_KEY=... npm run seed:recipes

alter table recipes
  add column if not exists instructions text,
  add column if not exists image_url text;

alter table recipe_ingredients
  add column if not exists unit text;

