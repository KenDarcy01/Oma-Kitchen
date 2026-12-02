-- Remove the duplicate Mini Egg Chocolate Biscuit Cake (the earlier copy, saved 2026-11-03 10:20).
-- The later copy, slug mini-egg-chocolate-biscuit-cake-2, stays.
delete from public.oma_recipes
where slug = 'mini-egg-chocolate-biscuit-cake'
  and exists (select 1 from public.oma_recipes where slug = 'mini-egg-chocolate-biscuit-cake-2');
