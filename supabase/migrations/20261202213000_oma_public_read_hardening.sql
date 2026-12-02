-- Public guest browsing (for the App Store / Play Store build): anyone may read published recipes and
-- photos without signing in; only admins (public.oma_editors) sign in and change anything.
-- Reading was already open (policy "oma_recipes public read" and the public oma-photos bucket).
-- RLS already blocks guests from writing; this also removes the unused write grants from anon so a
-- future policy mistake can't open writes. Only cookbook (oma_) objects are touched.
revoke insert, update, delete, truncate on public.oma_recipes from anon;
revoke all on public.oma_editors from anon;
revoke all on public.oma_ai_calls from anon;
