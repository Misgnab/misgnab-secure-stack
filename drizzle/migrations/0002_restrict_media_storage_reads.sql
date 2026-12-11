DROP POLICY IF EXISTS published_storage ON storage.objects;
DROP POLICY IF EXISTS owner_read_storage ON storage.objects;
CREATE POLICY owner_read_storage ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'project-media' AND (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));