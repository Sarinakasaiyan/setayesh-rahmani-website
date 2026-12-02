UPDATE public.about
SET social_links = jsonb_set(
  COALESCE(social_links, '{}'::jsonb),
  '{instagram}',
  '"https://www.instagram.com/setaayeshrahmani/"'::jsonb,
  true
);

