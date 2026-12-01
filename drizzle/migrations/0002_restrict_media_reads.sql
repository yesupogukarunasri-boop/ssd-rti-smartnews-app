DROP POLICY IF EXISTS "Anyone can view media" ON storage.objects;
CREATE POLICY "Anyone can view news images" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'media' AND (storage.foldername(name))[2] = 'news');
CREATE POLICY "Owner or admin view other media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'media' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(),'admin')));
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;